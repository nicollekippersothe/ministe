import Image from "next/image";
import { IconeSeta, IconeWhatsapp } from "./Icones";
import { linkWhatsapp, mensagemDoItem, preco } from "@/lib/formato";
import type { Item, Negocio } from "@/lib/tipos";

/**
 * O catalogo da pagina publica, em cartoes.
 *
 * Antes cada item era titulo, descricao, preco e um link verde soltos numa
 * grade de duas colunas. Tres coisas saiam erradas dai, e as tres foram
 * relatadas por quem publicou a propria pagina:
 *
 * 1. Sem moldura, os itens eram texto solto, e o unico bloco com cor forte era
 *    o link do WhatsApp repetido em cada um. O que a pessoa via primeiro era o
 *    botao, e nao o que ela vende.
 * 2. Item sem foto ficava com metade da altura do vizinho com foto, entao a
 *    grade saia com o pe torto e nenhum preco alinhado com o outro.
 * 3. Duas colunas com dois itens deixavam a coluna do catalogo com um palmo de
 *    conteudo e o resto da tela em branco no monitor.
 *
 * Agora cada item e um cartao fechado: moldura, fundo do tema, foto encostada
 * no topo quando existe, e uma barra embaixo com o preco e a acao, separada do
 * texto por um fio. O preco passa a ser a peca de maior peso do cartao, que e a
 * ordem em que a pessoa le uma lista de servico, e o botao continua inteiro no
 * alcance do dedo com 44 pixels de altura.
 *
 * Tudo em CSS. A pagina publica continua com o mesmo JavaScript proprio de
 * antes, que e so o selo de horario.
 */

/**
 * Ate dois itens, o cartao deita e ocupa a coluna inteira.
 *
 * A grade de duas colunas so tem o que mostrar a partir do terceiro item. Com
 * dois, ela produz dois cartoes estreitos no alto de uma coluna de 45rem e um
 * vazio embaixo do tamanho de meia tela. Deitado, o mesmo par de itens ocupa a
 * largura toda, a foto vai para o lado do texto, e a secao ganha corpo sem
 * nenhuma palavra inventada.
 */
const LIMITE_DEITADO = 2;

/**
 * A proporção do quadro da foto: a da própria imagem, dentro de um intervalo.
 *
 * O quadro era sempre 4 por 3 com `object-cover`, e uma captura de tela larga
 * (um produto digital, uma página, um print) saía com as pontas cortadas e o
 * texto pela metade. Agora o quadro acompanha a imagem (de 4 por 5 até 3 por 1)
 * e a imagem preenche o quadro (`object-cover`): com a medida real isso mostra
 * a imagem inteira, e a foto antiga, gravada como 1200 por 900 de mentira,
 * continua preenchendo sem faixa cinza.
 */
function proporcaoDoQuadro(largura: number | null, altura: number | null): number {
  if (!largura || !altura) return 4 / 3;
  return Math.min(3, Math.max(0.8, largura / altura));
}

/** Imagem larga não deita ao lado do texto, porque a lateral cortaria as pontas. */
export function fotoCabeDeLado(item: Item): boolean {
  const f = item.fotos[0];
  if (!f || !f.largura || !f.altura) return true;
  return f.largura / f.altura < 1.2;
}

/** A foto sozinha, ou a faixa que corre de lado quando ha mais de uma. */
function Fotos({
  item,
  deitado,
  larga = false,
}: {
  item: Item;
  deitado: boolean;
  /** No monitor, imagem larga ocupa só a metade do cartão, com o texto ao lado. */
  larga?: boolean;
}) {
  if (item.fotos.length === 0) return null;
  const proporcao = proporcaoDoQuadro(item.fotos[0].largura, item.fotos[0].altura);

  /*
   * Deitado, a foto sai do fluxo e forra a lateral esquerda do cartao inteiro,
   * e o cartao reserva o espaco dela com padding. E o que faz a foto ter a
   * altura do texto ao lado sem ninguem medir nada em JavaScript.
   */
  const moldura = deitado
    ? "sm:absolute sm:inset-y-0 sm:left-0 sm:aspect-auto sm:w-[38%]"
    : larga
      ? "lg:w-[55%] lg:self-start"
      : "";

  /*
   * A moldura fica escrita uma vez, e o que muda por dentro e so o miolo: uma
   * foto sozinha ocupa o quadro inteiro, e varias entram na faixa que corre de
   * lado. As duas versoes ja tiveram a moldura copiada, e copia de moldura e o
   * jeito de a proporcao mudar num lugar so.
   */
  return (
    <div
      style={{ "--ar": proporcao } as React.CSSProperties}
      className={`relative aspect-(--ar) w-full shrink-0 overflow-hidden bg-borda ${moldura}`}
    >
      {item.fotos.length === 1 ? (
        <Image
          src={item.fotos[0].url}
          alt={item.fotos[0].alt}
          width={item.fotos[0].largura}
          height={item.fotos[0].altura}
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 240px, (max-width: 1280px) 340px, 560px"
          className={`absolute inset-0 h-full w-full object-cover`}
        />
      ) : (
        <>
          {/*
            A segunda foto fica espiando pela direita: e o convite para
            arrastar, e vale tanto no dedo quanto no mouse. Encaixe pelo
            comeco, para a foto parar encostada na borda do cartao.
          */}
          <div className="faixa faixa-do-cartao absolute inset-0 flex gap-1 overflow-x-auto">
            {item.fotos.map((foto, i) => (
              <div
                key={foto.url}
                className="relative h-full w-[87%] shrink-0 overflow-hidden bg-borda"
              >
                <Image
                  src={foto.url}
                  alt={i === 0 ? foto.alt : `${foto.alt}, foto ${i + 1}`}
                  width={foto.largura}
                  height={foto.altura}
                  sizes="(max-width: 640px) 80vw, (max-width: 1024px) 210px, 300px"
                  className={`absolute inset-0 h-full w-full object-cover`}
                />
              </div>
            ))}
          </div>
          <p className="sr-only">
            {item.fotos.length} fotos, arraste para o lado para ver as outras.
          </p>
        </>
      )}
    </div>
  );
}

function Cartao({
  item,
  negocio,
  deitado,
  linhaInteira = false,
}: {
  item: Item;
  negocio: Negocio;
  deitado: boolean;
  /** O último de uma lista ímpar ocupa as duas colunas, sem deixar buraco. */
  linhaInteira?: boolean;
}) {
  const mensagem = mensagemDoItem(negocio.mensagemItem, item.titulo);
  const temFoto = item.fotos.length > 0;
  // O cartão só deita a foto ao lado quando ela cabe de lado sem cortar.
  const lado = deitado && fotoCabeDeLado(item);
  /*
   * Imagem larga (captura de tela, banner de produto) num cartão sozinho no
   * monitor ocupava a coluna inteira e mandava no cartão: o olho ia para a
   * imagem e o botão ficava longe do que ele fecha. No monitor ela passa a
   * ocupar a metade, com título, preço e botão ao lado, juntos (proximidade).
   */
  const larga = deitado && temFoto && !lado;

  const etiqueta =
    negocio.mostrarPrecos && item.precoCentavos !== null
      ? preco(item.precoCentavos)
      : null;

  /*
   * O botão do cartão tem três jeitos. O padrão é a conversa no WhatsApp com a
   * mensagem pronta; quem vende produto, curso ou serviço agendado em outro
   * lugar aponta para o próprio link, com o texto que quiser; e "nenhum" deixa
   * o cartão só para leitura.
   */
  const tipoDoBotao = item.botaoTipo ?? "whatsapp";
  const conversa =
    tipoDoBotao === "whatsapp" && negocio.whatsapp && mensagem
      ? linkWhatsapp(negocio.whatsapp, mensagem)
      : null;
  const destino =
    tipoDoBotao === "link" && item.botaoUrl ? item.botaoUrl : null;
  const rotuloDoLink = item.botaoRotulo?.trim() || "Saber mais";

  /*
   * A barra de baixo so existe quando ha o que colocar nela. Preco escondido
   * pelo dono, item de preco em branco e negocio que atende por outro canal
   * caem todos aqui, e o cartao fecha na descricao, com a mesma moldura.
   */
  const temBarra = etiqueta !== null || conversa !== null || destino !== null;

  return (
    <li
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-borda bg-fundo ${
        linhaInteira ? "sm:col-span-2" : ""
      } ${
        deitado
          ? `sm:min-h-[9rem] ${temFoto && lado ? "sm:pl-[38%]" : ""} ${larga ? "lg:flex-row" : ""}`
          : "h-full"
      }`}
    >
      <Fotos item={item} deitado={lado} larga={larga} />

      <div className="flex min-w-0 flex-1 flex-col">
      <div
        className={`flex flex-1 flex-col gap-1.5 ${deitado ? "p-5" : "p-4"}`}
      >
        <h3
          className={`leading-snug font-semibold text-pretty text-texto ${
            deitado ? "text-[1.0625rem]" : "text-[0.95rem]"
          }`}
        >
          {item.titulo}
        </h3>

        {item.descricao ? (
          <p className="max-w-[48ch] text-sm leading-relaxed text-pretty text-suave">
            {item.descricao}
          </p>
        ) : null}
      </div>

      {temBarra ? (
        /*
         * A barra empilha por padrao e so deita quando cabe.
         *
         * Preco e botao lado a lado dependiam do tamanho do preco: R$ 74,00
         * cabia na mesma linha e R$ 180,00 empurrava o botao para baixo, entao
         * a mesma pagina saia com uns cartoes de um jeito e outros de outro. A
         * coluna e o arranjo que vale para qualquer preco, e a linha fica para
         * o cartao deitado, que tem a largura da coluna inteira.
         */
        <div
          className={`mt-auto flex flex-col items-start gap-2 border-t border-borda py-2.5 ${
            deitado
              ? "px-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              : "px-4"
          }`}
        >
          {etiqueta ? (
            <p className="text-[1.05rem] leading-none font-semibold tabular-nums text-texto">
              {etiqueta}
            </p>
          ) : null}

          {conversa ? (
            <a
              href={conversa}
              target="_blank"
              rel="noopener noreferrer"
              /*
               * Este e o botao que converte a pagina inteira: ele fica no
               * celular de quem esta decidindo pedir, e com 20 pixels de altura
               * o dedo erra e a pessoa desiste. Ja foi medido em 169 por 20
               * aqui, e o minimo de 44 pixels de altura ficou desde entao.
               *
               * A cor saiu do texto e ficou so no simbolo. O verde repetido em
               * cada item era o que pesava mais na secao, e quem publicou a
               * pagina viu isso antes de qualquer medida: o botao dominava o
               * que ela vende. Menor peso na tela, mesmo tamanho no dedo.
               */
              className="acao-do-item inline-flex min-h-11 items-center gap-2 rounded-full border border-borda bg-superficie px-3.5 text-sm font-medium text-texto"
            >
              <IconeWhatsapp className="h-4 w-4 shrink-0 text-zap" />
              {item.botaoRotulo?.trim() || "Pedir pelo WhatsApp"}
              <span className="sr-only">, {item.titulo}, abre em outra aba</span>
            </a>
          ) : null}

          {destino ? (
            <a
              href={destino}
              target="_blank"
              rel="noopener noreferrer"
              className="acao-do-item inline-flex min-h-11 items-center gap-2 rounded-full border border-borda bg-superficie px-3.5 text-sm font-medium text-texto"
            >
              {rotuloDoLink}
              <IconeSeta className="h-4 w-4 shrink-0 text-destaque" />
              <span className="sr-only">, {item.titulo}, abre em outra aba</span>
            </a>
          ) : null}
        </div>
      ) : null}
      </div>
    </li>
  );
}

export function Catalogo({ negocio }: { negocio: Negocio }) {
  const itens = negocio.itens.filter((i) => i.ativo);
  if (itens.length === 0) return null;

  const deitado = itens.length <= LIMITE_DEITADO;

  return (
    <ul
      className={`grid grid-cols-1 gap-4 ${
        deitado ? "" : "sm:grid-cols-2 sm:gap-5"
      }`}
    >
      {itens.map((item, i) => {
        /*
         * Com três, cinco ou sete itens a última célula da grade ficava vazia,
         * um buraco do tamanho de um cartão ao lado do último item. Deitado, ele
         * usa a linha inteira, e a grade fecha sem inventar item nenhum.
         */
        const sobra = !deitado && itens.length % 2 === 1 && i === itens.length - 1;
        return (
          <Cartao
            key={item.id}
            item={item}
            negocio={negocio}
            deitado={deitado || sobra}
            linhaInteira={sobra}
          />
        );
      })}
    </ul>
  );
}
