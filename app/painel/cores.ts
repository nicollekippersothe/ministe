import {
  CAMPOS_DE_COR,
  lerVisual,
  type OndeDaCor,
  problemasDeCor,
  VISUAL_PADRAO,
  type Visual,
} from "@/lib/visual";
import { podePersonalizar } from "@/lib/plano";
import type { Negocio } from "@/lib/tipos";

/**
 * Lê do formulário só as cores de um lugar do painel e as junta ao visual que
 * já estava gravado.
 *
 * As cores se escolhem em três telas (Aparência, botão e links), cada uma com o
 * seu formulário. Cada uma grava só as suas e deixa as outras como estão, e o
 * campo ausente do envio quer dizer "nada mudou", não "voltar ao tema". Cor do
 * plano pago: no gratuito devolve o visual intacto.
 *
 * Devolve `erro` no formato de `?erro=`, para a tela mostrar a frase junto do
 * campo, e nada é gravado quando há erro.
 */
export function juntarCores(
  negocio: Negocio,
  f: FormData,
  onde: OndeDaCor,
): { visual: Visual } | { erro: string } {
  const atual = negocio.visual ? lerVisual(negocio.visual) : VISUAL_PADRAO;
  if (!podePersonalizar(negocio.plano)) return { visual: atual };

  const cores = { ...atual.cores };
  for (const c of CAMPOS_DE_COR.filter((x) => x.onde === onde)) {
    const nome = `cor-${c.chave}`;
    if (!f.has(nome)) continue;
    const bruto = String(f.get(nome) ?? "").trim();
    if (bruto === "") {
      cores[c.chave] = null;
      continue;
    }
    const lido = lerVisual({ cores: { [c.chave]: bruto } }).cores[c.chave];
    if (lido === null) return { erro: "cor_formato" };
    cores[c.chave] = lido;
  }

  const ruins = problemasDeCor(cores, negocio.tema);
  if (ruins.length > 0) return { erro: `cor_${ruins[0]}` };
  return { visual: { ...atual, cores } };
}
