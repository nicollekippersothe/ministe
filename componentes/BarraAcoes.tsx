import { IconeDoLink, IconeWhatsapp } from "./Icones";
import { acoesDoRodape, type AcaoPronta } from "@/lib/acoes";
import type { Negocio } from "@/lib/tipos";

/**
 * A barra fixa no rodape da pagina publica.
 *
 * Ate duas acoes: a primeira cheia, a segunda contornada.
 *
 * **O botao principal e preto, padrao Apple, e nao mais um pill verde gritante.**
 * A dona apontou que o verde do WhatsApp chamava atencao demais na base branca.
 * Agora o botao principal e da cor da tinta, e o verde fica so no icone do
 * WhatsApp, onde continua dizendo "isto abre o WhatsApp" sem dominar a tela. O
 * botao secundario ganha a cor auxiliar da marca, a marsala, no texto e no
 * icone. Uma cor forte por tela, e nunca duas competindo.
 *
 * O data-evento e o gancho da contagem de cliques. Nao carrega JavaScript.
 */
export function BotaoAcao({
  acao,
  principal,
  interativo = true,
  compacto = false,
}: {
  acao: AcaoPronta;
  principal: boolean;
  interativo?: boolean;
  /**
   * Para o botão aparecer dentro da prévia de celular da tela inicial, que
   * tem 304px de largura contra os 393 de um telefone de verdade. Na medida
   * cheia ele ocupa a tela inteira ali dentro e o produto parece um aplicativo
   * de botão gigante.
   */
  compacto?: boolean;
}) {
  const base = `botao-acao flex w-full items-center justify-center rounded-full font-semibold tracking-[-0.01em] ${
    compacto
      ? "h-10 gap-2 px-4 text-[0.85rem]"
      : "h-12 gap-2.5 px-5 text-[1rem]"
  }`;

  /*
   * Sombra neutra e discreta, nunca colorida.
   *
   * O brilho colorido embaixo do botao e o detalhe que mais data um desenho:
   * ele imita luz que a cor do botao nao emite, e le como aplicativo de 2016.
   * Uma sombra de contato, quase preta e curta, faz o botao pousar na
   * superficie sem anunciar efeito.
   */
  const cor = !principal
    ? "border border-[color:var(--c-botao,var(--c-borda))] bg-superficie text-[color:var(--c-botao,var(--c-destaque))] hover:border-destaque/40"
    : "bg-[color:var(--c-botao,var(--c-texto))] text-[color:var(--c-botao-texto,var(--c-superficie))] shadow-[0_1px_2px_rgba(28,25,23,0.16)] hover:brightness-110";

  const tamanhoIcone = compacto ? "h-4 w-4" : "h-5 w-5";
  // O icone do WhatsApp fica verde no botao preto: o verde vira detalhe de
  // reconhecimento, e nao o botao inteiro.
  const corIcone = principal && acao.whatsapp ? "text-zap" : "";
  const miolo = (
    <>
      {acao.whatsapp ? (
        <IconeWhatsapp className={`${tamanhoIcone} ${corIcone}`} />
      ) : (
        <IconeDoLink icone={acao.icone} className={tamanhoIcone} />
      )}
      {acao.rotulo}
    </>
  );

  if (!interativo) {
    return (
      <span className={`${base} ${cor}`} aria-hidden>
        {miolo}
      </span>
    );
  }

  /*
   * Ligar e conversar no WhatsApp abrem na mesma aba: o wa.me entrega a pessoa
   * ao aplicativo ou ao WhatsApp Web, e uma aba nova só deixava a página
   * esperando atrás. A contagem do clique sai por sendBeacon e sobrevive à
   * troca de página. Só o link que leva a outro site abre em aba nova.
   */
  const mesmaAba =
    acao.href.startsWith("tel:") || acao.href.startsWith("https://wa.me/");

  return (
    <a
      href={acao.href}
      target={mesmaAba ? undefined : "_blank"}
      rel={mesmaAba ? undefined : "noopener noreferrer"}
      data-evento={acao.evento}
      className={`${base} ${cor} transition-colors`}
    >
      {miolo}
      {mesmaAba ? null : <span className="sr-only">, abre em outra aba</span>}
    </a>
  );
}

/**
 * Espaço que a página precisa deixar embaixo para o conteúdo não terminar
 * debaixo da barra fixa.
 *
 * Mora aqui de propósito, junto de quem desenha a barra: com dois botões ela
 * passa de 130px, e um número fixo lá na página não acompanha. Foi assim que
 * a assinatura do rodapé ficou coberta sem ninguém ver.
 */
export function respiroDaBarra(negocio: Negocio): string {
  const quantas = acoesDoRodape(negocio).length;
  if (quantas === 0) return "pb-10";
  return quantas === 1 ? "pb-32" : "pb-44";
}

export function BarraAcoes({ negocio }: { negocio: Negocio }) {
  const acoes = acoesDoRodape(negocio);
  if (acoes.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-fundo/92 backdrop-blur-sm">
      <div
        className="mx-auto flex w-full max-w-[34rem] flex-col gap-2 px-4 pt-3"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        {acoes.map((a, i) => (
          <BotaoAcao key={a.rotulo} acao={a} principal={i === 0} />
        ))}
      </div>
    </div>
  );
}
