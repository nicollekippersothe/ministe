import { Marca } from "@/componentes/Marca";
import { NOME_PRODUTO } from "@/lib/marca";
import type { Negocio } from "@/lib/tipos";

/**
 * Duas coisas diferentes no mesmo rodapé.
 *
 * A assinatura só aparece no plano gratuito: é ela que faz o produto
 * circular, e tirar ela é o primeiro motivo para alguém pagar.
 *
 * A denúncia aparece em toda página, inclusive nas pagas. Golpista paga
 * assinatura sem pestanejar, e uma denúncia que só existe na página de quem
 * não pagou não serve para nada. Fica discreta, do tamanho de nota de rodapé,
 * porque a página é do negócio e não nossa.
 */
export function Rodape({ negocio }: { negocio: Negocio }) {
  return (
    <footer className="flex flex-col items-center gap-2 pb-8 text-center">
      {negocio.plano === "gratuito" ? (
        /*
         * O convite fecha a página, e só nela. Quem chega ao fim de uma página
         * montada aqui acabou de ver o produto funcionando: é o momento em que
         * "eu também quero" aparece, e a página gratuita existe para ele ser
         * possível. Fica no fim, abaixo de tudo o que é do negócio, e o botão é
         * de contorno para nunca competir com o "Chamar no WhatsApp" da pessoa.
         * Só o texto que o produto já diz na tela inicial, sem número nem frase
         * de prova social.
         */
        <section
          aria-labelledby="convite-titulo"
          className="mb-2 flex w-full flex-col items-center gap-3 border-t border-borda px-5 pt-9 pb-7 lg:border-t-0"
        >
          <Marca href={null} />
          <h2
            id="convite-titulo"
            className="titulo text-balance text-[1.35rem] leading-tight text-texto lg:text-[1.6rem]"
          >
            Crie a sua página também
          </h2>
          <p className="max-w-[40ch] text-sm leading-relaxed text-pretty text-suave">
            Catálogo, horários, galeria e o botão de WhatsApp num endereço só
            seu. A página gratuita abre no navegador do celular.
          </p>
          <a
            href="/criar"
            className="mt-1 inline-flex min-h-12 items-center justify-center rounded-full border border-contorno bg-superficie px-6 text-[0.95rem] font-semibold text-texto hover:border-texto"
          >
            Criar a minha, é grátis
            <span className="sr-only"> com {NOME_PRODUTO}</span>
          </a>
        </section>
      ) : null}

      {negocio.plano === "gratuito" ? (
        <p className="text-xs text-suave">
          feito com{" "}
          <a
            href="/"
            className="font-medium text-suave underline decoration-borda underline-offset-2 hover:text-texto"
          >
            {NOME_PRODUTO}
          </a>
        </p>
      ) : null}

      <a
        href={`/denunciar?p=${encodeURIComponent(negocio.slug)}`}
        rel="nofollow"
        className="-mx-2 inline-flex min-h-11 items-center px-2 text-xs text-suave underline decoration-borda underline-offset-2 hover:text-texto"
      >
        Denunciar esta página
      </a>
    </footer>
  );
}
