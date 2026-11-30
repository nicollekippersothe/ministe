import { NextResponse } from "next/server";
import { enderecoLivre } from "@/lib/dados";
import { conferirFormato, MOTIVOS, normalizar } from "@/lib/slug";

export const dynamic = "force-dynamic";

/**
 * Diz se um endereço está livre, para o cadastro avisar enquanto a pessoa
 * digita. Só lê, e o que ela descobre aqui já é público de qualquer jeito
 * (basta abrir o endereço no navegador).
 */
/**
 * Até duas variações livres de um endereço recusado.
 *
 * "Escolha outro" deixava a pessoa inventando às cegas, e quem tem nome comum
 * tentava três vezes. As variações são só números (`camila-reis-2`): um sufixo
 * com palavra ("-agenda", "-oficial") inventaria um sentido que a pessoa não
 * escolheu. Cada uma passa pelo mesmo formato e pela mesma conferência do
 * banco que o envio usa, então o que aparece aqui é o que o envio aceita.
 */
async function variacoesLivres(base: string): Promise<string[]> {
  const achadas: string[] = [];
  for (let n = 2; n <= 6 && achadas.length < 2; n++) {
    const candidato = `${base}-${n}`;
    if (conferirFormato(candidato)) continue;
    if (await enderecoLivre(candidato)) achadas.push(candidato);
  }
  return achadas;
}

export async function GET(pedido: Request) {
  const bruto = new URL(pedido.url).searchParams.get("slug") ?? "";
  const slug = normalizar(bruto);

  const recusa = conferirFormato(slug);
  if (recusa) {
    // Só reservado tem conserto por sufixo. Curto, longo e formato pedem
    // outro nome, e "restrito" existe justamente para barrar o parecido.
    const sugestoes = recusa === "reservado" ? await variacoesLivres(slug) : [];
    return NextResponse.json({ slug, livre: false, motivo: MOTIVOS[recusa], sugestoes });
  }

  const livre = await enderecoLivre(slug);
  return NextResponse.json({
    slug,
    livre,
    motivo: livre ? null : MOTIVOS.ocupado,
    sugestoes: livre ? [] : await variacoesLivres(slug),
  });
}
