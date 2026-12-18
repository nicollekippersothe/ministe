import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { conferirLink } from "./links.ts";

/**
 * A miniatura de um link: o título, a imagem de capa e o nome do site, lidos
 * das marcas Open Graph da página do outro lado. É o mesmo cartão que o
 * WhatsApp monta quando alguém cola um link na conversa.
 *
 * **Buscar endereço digitado por alguém é a porta clássica de SSRF**, e cada
 * linha aqui fecha um pedaço dela:
 *
 * - o endereço passa por `conferirLink` antes de tudo (regra 7 do AGENTS.md),
 *   que já recusa IP puro, esquema que não seja http e usuário no endereço;
 * - o nome é resolvido aqui, e todo endereço que voltar precisa ser público:
 *   rede interna, loopback, link-local e a faixa de metadados da nuvem saem;
 * - redirecionamento é seguido à mão, no máximo três, e cada salto passa pela
 *   mesma conferência, senão um site público mandaria a busca para dentro;
 * - quatro segundos de prazo e 512 KB lidos no máximo, só de HTML.
 *
 * Fica um buraco conhecido, o de DNS que muda de resposta entre a conferência e
 * a conexão. Fechar ele pede um agente de HTTP preso ao IP conferido. O risco
 * aqui é baixo porque a resposta nunca volta crua para quem pediu: sai daqui só
 * título, nome do site e um endereço de imagem https.
 */
export type Miniatura = {
  url: string;
  site: string;
  titulo: string | null;
  imagem: string | null;
};

const PRAZO_MS = 4000;
const LIMITE_BYTES = 512 * 1024;
const SALTOS = 3;

/** IPv4 em quatro números, para conferir faixa. */
function partesV4(ip: string): number[] | null {
  const p = ip.split(".").map(Number);
  return p.length === 4 && p.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
    ? p
    : null;
}

/** Endereço que só existe dentro de uma rede, e que a busca nunca pode tocar. */
export function enderecoInterno(ip: string): boolean {
  const v4 = partesV4(ip.startsWith("::ffff:") ? ip.slice(7) : ip);
  if (v4) {
    const [a, b] = v4;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  return (
    v6 === "::" ||
    v6 === "::1" ||
    v6.startsWith("fc") ||
    v6.startsWith("fd") ||
    v6.startsWith("fe8") ||
    v6.startsWith("fe9") ||
    v6.startsWith("fea") ||
    v6.startsWith("feb") ||
    v6.startsWith("ff")
  );
}

async function hostPublico(host: string): Promise<boolean> {
  if (isIP(host)) return false;
  try {
    const todos = await lookup(host, { all: true, verbatim: true });
    return todos.length > 0 && todos.every((r) => !enderecoInterno(r.address));
  } catch {
    return false;
  }
}

/** Lê o corpo até o limite, e para de baixar quando ele estoura. */
async function lerAteOLimite(resposta: Response): Promise<string> {
  const leitor = resposta.body?.getReader();
  if (!leitor) return "";
  const pedacos: Uint8Array[] = [];
  let total = 0;
  while (total < LIMITE_BYTES) {
    const { done, value } = await leitor.read();
    if (done || !value) break;
    pedacos.push(value);
    total += value.byteLength;
  }
  await leitor.cancel().catch(() => {});
  return new TextDecoder("utf-8").decode(Buffer.concat(pedacos).subarray(0, LIMITE_BYTES));
}

const ENTIDADES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  apos: "'",
  nbsp: " ",
};

function decodificar(texto: string): string {
  return texto
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z#0-9]+);/gi, (m, e) => ENTIDADES[e.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

/** O `content` de uma meta, pela `property` ou pelo `name`, em qualquer ordem. */
function meta(html: string, chave: string): string | null {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const m of metas) {
    const nome = m.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1];
    if (nome?.toLowerCase() !== chave) continue;
    const conteudo = m.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1];
    if (conteudo) return decodificar(conteudo);
  }
  return null;
}

/** O que sai da página, já arrumado para a tela. */
export function lerMarcas(html: string, base: string): Omit<Miniatura, "url"> {
  const cabeca = html.slice(0, LIMITE_BYTES);
  const titulo =
    meta(cabeca, "og:title") ??
    meta(cabeca, "twitter:title") ??
    (cabeca.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]
      ? decodificar(cabeca.match(/<title[^>]*>([^<]*)<\/title>/i)![1])
      : null);
  const bruta = meta(cabeca, "og:image") ?? meta(cabeca, "twitter:image");
  let imagem: string | null = null;
  if (bruta) {
    try {
      const url = new URL(bruta, base);
      // Só https: a página do painel é https, e imagem http vira aviso de
      // conteúdo misto, ou some.
      if (url.protocol === "https:") imagem = url.toString();
    } catch {
      imagem = null;
    }
  }
  const site =
    meta(cabeca, "og:site_name") ?? new URL(base).hostname.replace(/^www\./, "");
  return {
    titulo: titulo ? titulo.slice(0, 140) : null,
    imagem,
    site: site.slice(0, 80),
  };
}

/** Busca a miniatura. Nulo quando o link não deixa ler, por qualquer motivo. */
export async function buscarMiniatura(entrada: string): Promise<Miniatura | null> {
  const conferido = conferirLink(entrada);
  if (!conferido.ok) return null;

  let atual = conferido.url;
  for (let salto = 0; salto <= SALTOS; salto++) {
    const url = new URL(atual);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!(await hostPublico(url.hostname))) return null;

    let resposta: Response;
    try {
      resposta = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(PRAZO_MS),
        headers: {
          accept: "text/html,application/xhtml+xml",
          "user-agent": "Mozilla/5.0 (compatible; MiniaturaDeLink/1.0)",
        },
      });
    } catch {
      return null;
    }

    if (resposta.status >= 300 && resposta.status < 400) {
      const destino = resposta.headers.get("location");
      await resposta.body?.cancel().catch(() => {});
      if (!destino) return null;
      const proximo = conferirLink(new URL(destino, url).toString());
      if (!proximo.ok) return null;
      atual = proximo.url;
      continue;
    }

    if (!resposta.ok) {
      await resposta.body?.cancel().catch(() => {});
      return null;
    }
    const tipo = resposta.headers.get("content-type") ?? "";
    if (!/text\/html|application\/xhtml/i.test(tipo)) {
      await resposta.body?.cancel().catch(() => {});
      return null;
    }

    try {
      const html = await lerAteOLimite(resposta);
      return { url: conferido.url, ...lerMarcas(html, atual) };
    } catch {
      return null;
    }
  }
  return null;
}
