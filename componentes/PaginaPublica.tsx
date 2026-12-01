import type { CSSProperties } from "react";
import { BarraAcoes, BotaoAcao, respiroDaBarra } from "./BarraAcoes";
import { Contagem } from "./Contagem";
import { Capa } from "./Capa";
import { Catalogo } from "./Catalogo";
import { Endereco } from "./Endereco";
import { Galeria } from "./Galeria";
import { Horarios } from "./Horarios";
import { LinksExtras } from "./LinksExtras";
import { Rodape } from "./Rodape";
import { Divisor, Secao } from "./Secao";
import { acoesDoRodape } from "@/lib/acoes";
import { receitaDe } from "@/lib/categorias";
import { EditavelNaPrevia } from "./EditavelNaPrevia";
import { chaveEfetiva, combinacao } from "@/lib/fontes";
import { localBusiness } from "@/lib/jsonld";
import { podeCatalogo, podeHorarios } from "@/lib/plano";
import type { Negocio } from "@/lib/tipos";
import { estiloDoVisual, visualEfetivo } from "@/lib/visual";

/**
 * A pagina publica inteira. Na etapa 3 a rota /[slug] passa a chamar isto
 * com o negocio vindo do Supabase, e nada aqui precisa mudar.
 *
 * Nenhuma secao aparece sem conteudo. Se o dono nao preencheu, some.
 *
 * Dois desenhos, mesmo HTML. No celular e uma coluna so, com a barra de acao
 * presa embaixo, no alcance do polegar. A partir de 1024px vira duas colunas:
 * identidade, horario, endereco e acoes a esquerda, e o que a pessoa veio ver
 * (catalogo, fotos, links) a direita, com a coluna da esquerda acompanhando a
 * rolagem. Uma coluna estreita de 34rem centralizada num monitor de 27
 * polegadas parece celular esquecido no meio da tela, e o produto se vende
 * como presenca profissional.
 *
 * A troca e so de layout: nenhuma secao aparece, some ou muda de conteudo
 * entre os dois. Assim o que foi testado no celular continua valendo.
 */
export function PaginaPublica({
  negocio: gravado,
  urlBase,
  contar = false,
  lapis = false,
  vitrine = false,
  parede = false,
}: {
  negocio: Negocio;
  urlBase: string;
  /**
   * Liga a contagem de visitas e cliques.
   *
   * Só `app/[slug]/page.tsx` passa. A prévia do painel renderiza esta mesma
   * página, com os botões de verdade, e sem esta trava o dono inflaria os
   * próprios números só de conferir antes de publicar.
   */
  contar?: boolean;
  /**
   * Põe um lápis em cada bloco, levando ao campo que o edita. Só a prévia do
   * painel liga: a página pública nunca leva o lápis.
   */
  lapis?: boolean;
  /**
   * Libera catálogo, horários e aparência independente do plano, para as
   * páginas de exemplo. Elas existem para mostrar o produto inteiro funcionando,
   * e continuam no plano gratuito para o rodapé de assinatura aparecer. Só
   * `app/[slug]/page.tsx` liga, e só para os exemplos e sem banco ligado.
   */
  vitrine?: boolean;
  /**
   * Mostra a parede (a cor de fundo atrás do cartão) também em tela estreita.
   * No celular de verdade o cartão ocupa a largura toda e a parede só aparece
   * nas laterais do monitor, então a prévia do painel, que tem a largura de um
   * celular, nunca mostraria a cor de fundo escolhida. Só a prévia liga.
   */
  parede?: boolean;
}) {
  /*
   * Catálogo e horários são do plano pago, e a conferência é feita aqui, no
   * render, com o plano já resolvido por `planoValido`. Quem assinou, montou o
   * catálogo e deixou o plano vencer segue com tudo guardado, e a página só
   * deixa de mostrar: no dia em que assinar de novo, volta como estava. O
   * `negocio` daqui para baixo (seções, selo, barra e JSON-LD) já é a versão
   * conferida, então nenhuma peça precisa repetir a regra.
   */
  const negocio: Negocio = {
    ...gravado,
    itens: vitrine || podeCatalogo(gravado.plano) ? gravado.itens : [],
    horarios: vitrine || podeHorarios(gravado.plano) ? gravado.horarios : [],
  };
  const visual = visualEfetivo(
    gravado.visual,
    vitrine ? "pago" : gravado.plano,
    gravado.tema,
  );
  /*
   * Dentro do cartão, `bg-fundo` quer dizer "um tom ao lado do cartão" (o
   * item do catálogo, a chapa de links), e nunca a parede. Com a parede em
   * outra cor, o item herdaria o azul da parede e o texto sumiria. Quando há
   * cor própria, o cartão redefine `--c-fundo` como o tom dele mesmo, e a barra
   * de baixo, que fica fora do cartão, assume a cor do cartão.
   */
  const personalizado = Object.values(visual.cores).some(Boolean);
  const dentroDoCartao = personalizado
    ? ({
        "--c-fundo":
          "color-mix(in srgb, var(--c-texto) 4%, var(--c-superficie))",
      } as CSSProperties)
    : undefined;
  const barra = personalizado
    ? ({ "--c-fundo": "var(--c-superficie)" } as CSSProperties)
    : undefined;
  const temItens = negocio.itens.some((i) => i.ativo);
  const temGaleria = negocio.galeria.length > 0;
  const temLinks = negocio.links.length > 0;
  /*
   * O risco daqui e o mesmo do `Endereco`, e a conta precisa ser a mesma dele:
   * a linha divisoria que separa horario de endereco era incondicional, entao
   * quem tem os dois em branco ganhava um risco solto embaixo da frase, com
   * nada depois. Isso e exatamente a gente da agenda: psicologa, professora de
   * yoga e tatuador atendem com hora marcada e guardam o endereco de proposito,
   * entao o defeito aparecia justo em quem o produto quer receber.
   */
  const temEndereco = Boolean(negocio.endereco || negocio.cidade);
  /*
   * A letra e conferida no render, e nao so na hora de salvar.
   *
   * O gatilho protege_cobranca devolve a fonte antiga num UPDATE de quem esta
   * no gratuito, mas o que ja esta gravado continua gravado. Entao quem
   * assinou, escolheu outra letra e deixou o plano vencer seguiria com ela
   * para sempre, porque ninguem mais toca na coluna. Com sete dias de teste
   * gratis, seriam sete dias comprando uma letra vitalicia.
   *
   * Conferir aqui nao apaga a escolha: a coluna guarda o que a pessoa
   * escolheu, e volta a valer no dia em que ela assinar de novo.
   */
  const fonte = combinacao(chaveEfetiva(negocio.plano, negocio.fonte));
  const respiro = respiroDaBarra(negocio);
  const acoes = acoesDoRodape(negocio);

  /*
   * Quem vende pelo olho mostra o trabalho antes da lista de serviços: no
   * fotógrafo, na tatuagem e no crochê, a foto é o argumento e o catálogo vem
   * depois de a pessoa gostar do que viu. Quem vende por item mantém o
   * catálogo na frente. A ordem sai da categoria, e a página é a mesma nos
   * dois casos: só a sequência das duas seções muda.
   */
  const galeriaNaFrente = receitaDe(negocio.categoria).galeriaPrimeiro;

  const catalogo = (
    <>
      {temItens ? <Divisor /> : null}
      <EditavelNaPrevia ativo={lapis} href="/painel/catalogo" rotulo="Editar o catálogo">
        <Secao id="catalogo" titulo={negocio.tituloCatalogo} vazia={!temItens}>
          <Catalogo negocio={negocio} />
        </Secao>
      </EditavelNaPrevia>
    </>
  );

  /*
   * "Fotos" nomeava o formato do arquivo. "Galeria" nomeia o que a seção é: o
   * lugar onde o trabalho fica pendurado, que é o motivo de a pessoa continuar
   * rolando. É também a palavra que o dono usa para falar dela.
   */
  const galeria = (
    <>
      {temGaleria ? <Divisor /> : null}
      <EditavelNaPrevia ativo={lapis} href="/painel/negocio#imagens" rotulo="Editar as fotos">
        <Secao id="galeria" titulo="Galeria" vazia={!temGaleria} amplo>
          <Galeria negocio={negocio} />
        </Secao>
      </EditavelNaPrevia>
    </>
  );

  return (
    <div
      data-tema={negocio.tema}
      /* `liso` é a ausência de acabamento, então nem vai ao DOM: só os fundos
         com pintura carregam o atributo. */
      data-fundo={negocio.fundo === "liso" ? undefined : negocio.fundo}
      data-fonte={fonte.chave}
      data-conta={contar ? negocio.slug : undefined}
      data-botoes={visual.botoes === "pilula" ? undefined : visual.botoes}
      style={estiloDoVisual(visual) as CSSProperties}
      className={`marca flow-root min-h-dvh bg-fundo ${fonte.classe}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusiness(negocio, urlBase)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />

      {/*
        `overflow-clip` no lugar de `overflow-hidden`, e a diferenca entre os
        dois e o que fazia a coluna da esquerda ficar parada.
        `overflow: hidden` transforma o elemento em container de rolagem, e a
        partir dai `position: sticky` la dentro passa a se prender a um
        container que nunca rola, ou seja, para de funcionar. A coluna da
        identidade ficava no alto e o resto do monitor virava faixa branca de
        mais de mil pixels ao lado do catalogo, que era a queixa de "vazio".
        `overflow: clip` recorta igual, mantem o canto arredondado e nao cria
        container de rolagem, entao o grude volta a valer contra a janela.
      */}
      <main
        style={dentroDoCartao}
        className={`mx-auto w-full max-w-[34rem] overflow-clip bg-superficie ${respiro} ${
          parede
            ? "my-3 max-w-[calc(100%-1.5rem)] rounded-3xl border border-borda"
            : ""
        } sm:my-8 sm:rounded-3xl sm:border sm:border-borda sm:shadow-[0_1px_3px_rgba(28,25,23,0.06),0_12px_36px_-12px_rgba(28,25,23,0.14)] lg:max-w-5xl lg:pb-0 xl:max-w-6xl`}
      >
        <div className="lg:grid lg:grid-cols-[19rem_1fr] lg:items-start lg:gap-0 xl:grid-cols-[21rem_1fr]">
          <div className="lg:col-span-2">
            <EditavelNaPrevia ativo={lapis} href="/painel/negocio#imagens" rotulo="Editar a capa">
              <Capa negocio={negocio} apenasCapa />
            </EditavelNaPrevia>
          </div>

          {/*
            Coluna da identidade. No celular ela e simplesmente o comeco da
            pagina; no monitor acompanha a rolagem, entao horario, endereco e
            o botao de conversa continuam a vista enquanto a pessoa percorre o
            catalogo, que e onde a decisao acontece.
          */}
          <div className="lg:sticky lg:top-8 lg:self-start lg:border-r lg:border-borda lg:pb-8">
            <EditavelNaPrevia ativo={lapis} href="/painel/negocio#nome" rotulo="Editar o nome e a frase">
              <Capa negocio={negocio} apenasIdentidade />
            </EditavelNaPrevia>
            <EditavelNaPrevia ativo={lapis} href="/painel/horarios" rotulo="Editar os horários">
              <Horarios negocio={negocio} />
            </EditavelNaPrevia>
            {temEndereco ? <Divisor /> : null}
            <EditavelNaPrevia ativo={lapis} href="/painel/negocio#endereco" rotulo="Editar o endereço">
              <Endereco negocio={negocio} />
            </EditavelNaPrevia>

            {acoes.length > 0 ? (
              <div className="hidden lg:block">
                <Divisor />
                <div className="flex flex-col gap-2.5 px-5 py-7">
                  {acoes.map((a, i) => (
                    <BotaoAcao key={a.rotulo} acao={a} principal={i === 0} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="lg:min-w-0">
            {galeriaNaFrente ? (
              <>
                {galeria}
                {catalogo}
              </>
            ) : (
              <>
                {catalogo}
                {galeria}
              </>
            )}

            {temLinks ? <Divisor /> : null}
            <EditavelNaPrevia ativo={lapis} href="/painel/links" rotulo="Editar os links">
              <Secao id="links" titulo="Links" vazia={!temLinks}>
                <LinksExtras negocio={negocio} />
              </Secao>
            </EditavelNaPrevia>
          </div>
        </div>

        <div className="lg:border-t lg:border-borda">
          <Rodape negocio={negocio} />
        </div>
      </main>

      {/* No monitor as acoes ja estao na coluna da esquerda, sempre a vista. */}
      <div className="lg:hidden" style={barra}>
        <BarraAcoes negocio={negocio} />
      </div>

      {contar ? <Contagem /> : null}
    </div>
  );
}
