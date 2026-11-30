import type { Plano, Tema } from "./tipos.ts";

/**
 * A aparência que a dona escolhe por cima do tema: cinco cores, o formato do
 * topo e o desenho dos botões. Recurso do plano pago.
 *
 * Tudo aqui é função pura, sem I/O, para a página pública, o painel e o teste
 * usarem a mesma conta. Cor chega como texto digitado, então nada daqui confia
 * nela: só passa `#rrggbb` (ou `#rgb`, que vira o longo), e cor que deixaria o
 * texto ilegível é descartada em vez de gravada.
 */

export type Topo = "capa" | "centro" | "arco" | "sem";
export type Botoes = "pilula" | "suave" | "reto";

export type CoresVisual = {
  /** A parede, atrás do cartão. */
  fundo: string | null;
  /** O cartão onde a página mora. */
  cartao: string | null;
  texto: string | null;
  /** Selos, foco e o que pede atenção. */
  destaque: string | null;
  /** Cor dos links da lista. Vazio segue o destaque. */
  links: string | null;
  /** Fundo do botão principal. Vazio segue a cor do texto. */
  botao: string | null;
  /** Letra do botão principal. Vazio escolhe clara ou escura sozinha. */
  botaoTexto: string | null;
};

export type Visual = {
  cores: CoresVisual;
  topo: Topo;
  botoes: Botoes;
};

export const TOPOS: { valor: Topo; nome: string; descricao: string }[] = [
  { valor: "capa", nome: "Capa larga", descricao: "Foto em faixa no alto e o retrato por cima." },
  { valor: "centro", nome: "Foto redonda ao centro", descricao: "Uma foto redonda, centralizada, com o nome logo abaixo." },
  { valor: "arco", nome: "Foto em arco ao centro", descricao: "A foto em arco, grande e centralizada." },
  { valor: "sem", nome: "Só o texto", descricao: "Nome e frase, sem foto no alto." },
];

export const BOTOES: { valor: Botoes; nome: string }[] = [
  { valor: "pilula", nome: "Redondo" },
  { valor: "suave", nome: "Cantos suaves" },
  { valor: "reto", nome: "Reto" },
];

/**
 * Onde cada cor se escolhe. As quatro da página moram em Aparência; a do botão
 * mora junto do botão, e a dos links junto da lista de links, que é onde a
 * pessoa já está olhando para aquilo que vai pintar.
 */
export type OndeDaCor = "aparencia" | "botao" | "links";

export const CAMPOS_DE_COR: { chave: keyof CoresVisual; nome: string; dica: string; onde: OndeDaCor }[] = [
  { chave: "fundo", nome: "Fundo da página", dica: "A cor atrás do cartão, vista nas laterais do monitor.", onde: "aparencia" },
  { chave: "cartao", nome: "Fundo do cartão", dica: "A cor onde ficam o nome, os horários e o catálogo.", onde: "aparencia" },
  { chave: "texto", nome: "Cor do texto", dica: "Nome, frase e títulos.", onde: "aparencia" },
  { chave: "destaque", nome: "Cor de destaque", dica: "Selos, foco e detalhes.", onde: "aparencia" },
  { chave: "links", nome: "Cor dos links", dica: "A lista de links. Quando fica no padrão, segue o destaque.", onde: "links" },
  { chave: "botao", nome: "Cor do botão", dica: "O botão principal, como o Chamar no WhatsApp. No padrão, segue a cor do texto.", onde: "botao" },
  { chave: "botaoTexto", nome: "Cor da letra do botão", dica: "No padrão, a página escolhe clara ou escura para ler bem sobre o botão.", onde: "botao" },
];

export const VISUAL_PADRAO: Visual = {
  cores: { fundo: null, cartao: null, texto: null, destaque: null, links: null, botao: null, botaoTexto: null },
  topo: "capa",
  botoes: "pilula",
};

/** Aceita `#rgb` e `#rrggbb`, devolve `#rrggbb` em minúsculas, ou nulo. */
export function normalizarCor(bruta: unknown): string | null {
  if (typeof bruta !== "string") return null;
  const t = bruta.trim().toLowerCase();
  const curto = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(t);
  if (curto) return `#${curto[1]}${curto[1]}${curto[2]}${curto[2]}${curto[3]}${curto[3]}`;
  return /^#[0-9a-f]{6}$/.test(t) ? t : null;
}

function canal(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminancia(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (
    0.2126 * canal((n >> 16) & 255) +
    0.7152 * canal((n >> 8) & 255) +
    0.0722 * canal(n & 255)
  );
}

/** Razão de contraste da WCAG, de 1 a 21. */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Lê o que veio do banco ou do formulário e devolve um Visual válido. */
export function lerVisual(bruto: unknown): Visual {
  const o = (bruto && typeof bruto === "object" ? bruto : {}) as Record<string, unknown>;
  const c = (o.cores && typeof o.cores === "object" ? o.cores : {}) as Record<string, unknown>;
  const topo = TOPOS.some((t) => t.valor === o.topo) ? (o.topo as Topo) : "capa";
  const botoes = BOTOES.some((b) => b.valor === o.botoes) ? (o.botoes as Botoes) : "pilula";
  return {
    cores: {
      fundo: normalizarCor(c.fundo),
      cartao: normalizarCor(c.cartao),
      texto: normalizarCor(c.texto),
      destaque: normalizarCor(c.destaque),
      links: normalizarCor(c.links),
      botao: normalizarCor(c.botao),
      botaoTexto: normalizarCor(c.botaoTexto),
    },
    topo,
    botoes,
  };
}

export const MIN_CONTRASTE = 4.5;

/** Cores de fábrica de cada tema, só para conferir contraste de quem escolheu só uma. */
export const BASE_DO_TEMA: Record<string, { fundo: string; cartao: string; texto: string; destaque: string }> = {
  areia: { fundo: "#f6f5f3", cartao: "#ffffff", texto: "#1b1b1b", destaque: "#8f4451" },
  noite: { fundo: "#14120f", cartao: "#1e1b17", texto: "#f5f1e8", destaque: "#e0a878" },
  menta: { fundo: "#f2f5f2", cartao: "#ffffff", texto: "#16201b", destaque: "#1f6b4f" },
  cosmico: { fundo: "#0b0b16", cartao: "#14131f", texto: "#efeaf6", destaque: "#a493f2" },
  minimal: { fundo: "#f5f5f7", cartao: "#ffffff", texto: "#1d1d1f", destaque: "#1d1d1f" },
};

/**
 * Os temas prontos, todos do plano gratuito. Cada um é um conjunto completo de
 * cores (fundo, cartão, texto e destaque), definido em app/globals.css.
 */
export const TEMAS: { valor: string; nome: string; descricao: string }[] = [
  { valor: "areia", nome: "Areia", descricao: "Claro e quente, com marsala de destaque. É o tema de partida." },
  { valor: "minimal", nome: "Minimal", descricao: "Branco e preto, no estilo Apple. Combina com qualquer trabalho." },
  { valor: "menta", nome: "Menta", descricao: "Claro e fresco, com verde de destaque. Boa para saúde e bem-estar." },
  { valor: "noite", nome: "Noite", descricao: "Escuro e quente, com dourado de destaque. Boa para fotografia e tatuagem." },
  { valor: "cosmico", nome: "Cósmico", descricao: "Escuro, com roxo suave. Boa para tecnologia e criação." },
];

export function temaConhecido(valor: unknown): valor is Tema {
  return TEMAS.some((t) => t.valor === valor);
}

export type ProblemaDeCor = "texto" | "destaque" | "links" | "botaoTexto";

/**
 * O que ficaria ilegível com estas cores sobre o cartão do tema.
 *
 * Devolve a lista de campos reprovados, vazia quando está tudo certo. Usada na
 * gravação (recusa e avisa) e no render (descarta só a cor ruim), então uma
 * cor reprovada nunca chega à tela de quem visita.
 */
export function problemasDeCor(cores: CoresVisual, tema: string): ProblemaDeCor[] {
  const base = BASE_DO_TEMA[tema] ?? BASE_DO_TEMA.areia;
  const cartao = cores.cartao ?? base.cartao;
  const ruins: ProblemaDeCor[] = [];
  if (cores.texto && contraste(cores.texto, cartao) < MIN_CONTRASTE) ruins.push("texto");
  if (!cores.texto && cores.cartao && contraste(base.texto, cartao) < MIN_CONTRASTE) ruins.push("texto");
  if (cores.destaque && contraste(cores.destaque, cartao) < MIN_CONTRASTE) ruins.push("destaque");
  if (!cores.destaque && cores.cartao && contraste(base.destaque, cartao) < MIN_CONTRASTE) ruins.push("destaque");
  if (cores.links && contraste(cores.links, cartao) < MIN_CONTRASTE) ruins.push("links");
  // A letra do botão escolhida à mão precisa ler sobre o fundo do botão.
  if (cores.botaoTexto) {
    const fundoDoBotao = cores.botao ?? cores.texto ?? base.texto;
    if (contraste(cores.botaoTexto, fundoDoBotao) < MIN_CONTRASTE) ruins.push("botaoTexto");
  }
  return ruins;
}

/** Branco ou quase preto, o que ler melhor sobre a cor dada. */
export function letraSobre(fundo: string): string {
  return contraste("#ffffff", fundo) >= contraste("#161616", fundo) ? "#ffffff" : "#161616";
}

/**
 * O visual que vale agora. Formato do topo e desenho dos botões valem em todos
 * os planos; as cores são do plano pago, e no gratuito voltam às do tema (o
 * que ficou gravado continua guardado).
 * Cor reprovada em contraste sai sozinha, o resto da escolha continua.
 */
export function visualEfetivo(
  visual: Visual | null | undefined,
  plano: Plano | string,
  tema: string,
): Visual {
  if (!visual) return VISUAL_PADRAO;
  const v = lerVisual(visual);
  if (plano !== "pago") {
    return { ...VISUAL_PADRAO, topo: v.topo, botoes: v.botoes };
  }
  const ruins = new Set(problemasDeCor(v.cores, tema));
  const cores = { ...v.cores };
  for (const r of ruins) cores[r] = null;
  // Cartão sem texto à altura é mais perigoso que texto sem cartão: se o texto
  // do tema não lê sobre o cartão escolhido, o cartão também sai.
  if (ruins.size > 0 && !v.cores.texto) cores.cartao = null;
  return { ...v, cores };
}

/** As variáveis CSS que a raiz da página veste. Vazio no padrão. */
export function estiloDoVisual(visual: Visual): Record<string, string> {
  const { fundo, cartao, texto, destaque, links, botao, botaoTexto } = visual.cores;
  const e: Record<string, string> = {};
  if (fundo) e["--c-fundo"] = fundo;
  if (cartao) e["--c-superficie"] = cartao;
  if (texto) {
    e["--c-texto"] = texto;
    e["--c-suave"] = `color-mix(in srgb, ${texto} 68%, ${cartao ?? "var(--c-superficie)"})`;
    e["--c-borda"] = `color-mix(in srgb, ${texto} 14%, ${cartao ?? "var(--c-superficie)"})`;
  } else if (cartao) {
    e["--c-borda"] = `color-mix(in srgb, var(--c-texto) 14%, ${cartao})`;
  }
  if (destaque) e["--c-destaque"] = destaque;
  if (links) e["--c-link"] = links;
  if (botao) {
    e["--c-botao"] = botao;
    e["--c-botao-texto"] = botaoTexto ?? letraSobre(botao);
  } else if (botaoTexto) {
    e["--c-botao-texto"] = botaoTexto;
  }
  return e;
}

/** Se há alguma escolha além do padrão. */
export function visualTemEscolha(v: Visual | null | undefined): boolean {
  if (!v) return false;
  return (
    v.topo !== VISUAL_PADRAO.topo ||
    v.botoes !== VISUAL_PADRAO.botoes ||
    Object.values(v.cores).some((c) => c !== null)
  );
}
