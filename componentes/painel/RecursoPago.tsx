import Link from "next/link";
import { TelaComPrevia } from "./TelaComPrevia";
import { preco } from "@/lib/formato";
import { NOME_DO_PLANO, PLANOS, DIAS_DE_TESTE } from "@/lib/pagamento/precos";

/**
 * A tela de uma parte da página que pertence ao plano pago.
 *
 * Ocupa o lugar do editor no gratuito. Diz o que a parte faz na página, o que
 * o plano libera, o preço e o caminho para assinar, e avisa que o que já
 * estava guardado volta no dia da assinatura. A página pública confere o plano
 * no render, então o que esta tela promete é o que a página faz.
 */
export function RecursoPago({
  titulo,
  chegada,
  libera,
  guardado,
}: {
  titulo: string;
  /** Uma frase sobre o que a parte faz na página. */
  chegada: string;
  /** O que o plano abre dentro desta parte. */
  libera: string[];
  /** Quando já há conteúdo guardado, diz qual. */
  guardado?: string | null;
}) {
  return (
    <TelaComPrevia chave={`bloqueado|${titulo}`}>
      <main className="mt-6">
        <Link
          href="/painel"
          className="-ml-2 inline-flex min-h-11 items-center px-2 text-sm text-suave lg:hidden"
        >
          Voltar
        </Link>

        <h1 className="titulo mt-2 text-2xl text-texto">{titulo}</h1>
        <p className="mt-2 max-w-prose leading-relaxed text-suave">{chegada}</p>

        <section
          aria-labelledby="plano-libera"
          className="mt-6 rounded-2xl border border-destaque bg-superficie p-5 sm:p-6"
        >
          <p
            id="plano-libera"
            className="text-xs font-semibold tracking-[0.1em] text-destaque uppercase"
          >
            Parte do plano {NOME_DO_PLANO.pago}
          </p>
          <ul className="mt-3 flex flex-col gap-2.5 text-[1rem] leading-snug text-texto">
            {libera.map((linha) => (
              <li key={linha} className="flex gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-destaque"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>{linha}</span>
              </li>
            ))}
          </ul>

          {guardado ? (
            <p className="mt-4 text-sm leading-relaxed text-suave">
              {guardado} Tudo continua guardado e volta para a página no dia em
              que você assinar.
            </p>
          ) : null}

          <Link
            href="/painel/plano"
            className="mt-5 flex h-12 items-center justify-center rounded-full bg-texto px-6 font-semibold text-superficie transition-transform duration-75 active:scale-[0.97]"
          >
            Ver o plano {NOME_DO_PLANO.pago}
          </Link>
          <p className="mt-2.5 text-center text-sm text-suave">
            A partir de {preco(PLANOS.mensal.valorCentavos)} por mês, com{" "}
            {DIAS_DE_TESTE} dias de teste no cartão de crédito.
          </p>
        </section>
      </main>
    </TelaComPrevia>
  );
}
