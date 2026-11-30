import Image from "next/image";
import { posicaoDoFoco } from "@/lib/supabase/imagens";
import type { Negocio } from "@/lib/tipos";
import { visualEfetivo } from "@/lib/visual";

export function Capa({
  negocio,
  nivel = 1,
  apenasCapa = false,
  apenasIdentidade = false,
}: {
  negocio: Negocio;
  /** 2 na prévia da tela inicial, para não existirem dois h1 na mesma página. */
  nivel?: 1 | 2;
  /**
   * No monitor a capa atravessa as duas colunas e a identidade mora só na da
   * esquerda, então a página pede as duas metades separadas. No celular ela
   * continua sendo chamada inteira, de uma vez.
   */
  apenasCapa?: boolean;
  apenasIdentidade?: boolean;
}) {
  /*
   * O formato do topo é escolha do plano pago. "capa" é o desenho de sempre
   * (faixa larga e retrato em arco por cima); os outros três tiram a faixa e
   * põem uma foto só, centralizada, que é a logo e, na falta dela, a capa.
   */
  const topo = visualEfetivo(negocio.visual, negocio.plano, negocio.tema).topo;
  const centrado = topo !== "capa";
  const fotoCentral = topo === "sem" ? null : (negocio.logo ?? negocio.capa);
  const temLogo = Boolean(negocio.logo);
  const Titulo = nivel === 1 ? "h1" : "h2";
  const mostrarCapa = !apenasIdentidade && !centrado;
  const mostrarIdentidade = !apenasCapa;

  /*
   * A legenda de parede traz só a cidade. O ramo ("Psicologia e terapia") já
   * chegou a morar aqui, e a dona da página pediu para ele sair: a categoria
   * serve para montar as seções e para o buscador, e a pessoa não quer ela
   * escrita em cima do nome. Some inteira quando não há cidade.
   */
  const legenda = negocio.cidade ?? "";

  return (
    <header className="relative">
      {/*
        No monitor a capa vira faixa. Mantida em 16/9 dentro de um container
        de 5xl ela passa de 500px de altura e empurra o negocio para fora da
        primeira tela, que e o oposto do que uma capa deveria fazer.

        16 por 5 e o meio termo medido: da 320px de altura num container de
        1024, e a identidade inteira (retrato, nome, frase, selo, endereco e os
        botoes) ainda cabe na primeira tela de um monitor de 900. Em 64 por 15,
        que era a proporcao anterior, a faixa tinha 240px e lia como cabecalho
        de rede social, com a foto espremida a ponto de nao se ver o que e.
      */}
      {mostrarCapa && negocio.capa ? (
        /* O ponto que a dona escolheu no painel manda no corte, e o mesmo par
           de números serve as duas molduras desta faixa: 16 por 9 no celular e
           16 por 5 no monitor. Capa sem ponto gravado sai centralizada, que é
           o corte de sempre. */
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-borda lg:aspect-[16/5]">
          <Image
            src={negocio.capa.url}
            alt={negocio.capa.alt}
            width={negocio.capa.largura}
            height={negocio.capa.altura}
            priority
            fetchPriority="high"
            sizes="(max-width: 560px) 100vw, (max-width: 1024px) 560px, 1152px"
            style={{ objectPosition: posicaoDoFoco(negocio.capa.foco) }}
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      {/*
        Centralizado no celular, alinhado a esquerda no monitor: a identidade
        passa a morar na coluna estreita, e texto centralizado numa coluna de
        19rem le pior do que alinhado.
      */}
      {mostrarIdentidade ? (
        <div
          className={`flex flex-col items-center px-5 pb-3 text-center ${
            centrado ? "pt-10" : "lg:items-start lg:text-left"
          } ${!centrado && !negocio.capa ? "pt-8" : ""}`}
        >
          {centrado && fotoCentral ? (
            <div
              className={`relative w-36 overflow-hidden border-[3px] border-superficie bg-borda ${
                topo === "centro"
                  ? "h-36 rounded-full"
                  : "h-44 rounded-t-[999px] rounded-b-2xl"
              }`}
            >
              <Image
                src={fotoCentral.url}
                alt={fotoCentral.alt}
                width={fotoCentral.largura}
                height={fotoCentral.altura}
                priority
                fetchPriority="high"
                sizes="144px"
                style={{ objectPosition: posicaoDoFoco(fotoCentral.foco) }}
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          {!centrado && temLogo && negocio.logo ? (
            /*
              O retrato deixou de ser a bolinha de rede social e virou a peça no
              nicho: um retângulo em pé com o topo em arco, emoldurado pela mesma
              cor da superfície, como um quadro pendurado numa parede de galeria.
              Sobe metade da própria altura para cima da capa, então a margem
              negativa acompanha o tamanho: 56 de 112 no celular, 64 de 128 no
              monitor. Fora de sincronia, ele encosta na foto de um lado e sobra
              do outro. O arco vem de um raio de topo maior que a meia-largura,
              que o navegador limita à meia-largura e fecha em meia-lua.
            */
            <div
              className={`relative ${
                negocio.capa ? "-mt-14 lg:-mt-16" : ""
              } retrato h-28 w-24 overflow-hidden rounded-t-[999px] rounded-b-xl border-[3px] border-superficie bg-superficie lg:h-32 lg:w-26`}
            >
              <Image
                src={negocio.logo.url}
                alt={negocio.logo.alt}
                width={negocio.logo.largura}
                height={negocio.logo.altura}
                loading="eager"
                sizes="(min-width: 1024px) 104px, 96px"
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          {/*
            A plaquinha da parede, acima do nome: um fio curto de latão e, sob
            ele, o ofício e a cidade em maiúsculas espaçadas, como a legenda de
            uma obra. O latão vem de `--c-ouro`, que existe em todos os temas e
            é o mesmo detalhe do herói da tela inicial.
          */}
          {legenda ? (
            <div
              className={`mt-4 flex flex-col items-center gap-2 ${centrado ? "" : "lg:items-start"}`}
            >
              <span
                aria-hidden
                className="block h-px w-8"
                style={{ background: "var(--c-ouro)" }}
              />
              <p className="text-[0.72rem] font-semibold tracking-[0.16em] text-suave uppercase">
                {legenda}
              </p>
            </div>
          ) : null}

          {/*
            O nome e a unica aparicao da letra de titulo do tema na pagina, e
            por isso ele tem escala de verdade. Escolher a letra e recurso pago,
            e ela precisa se ver de longe para valer o que custa.
          */}
          <Titulo
            className={`titulo ${
              legenda ? "mt-2.5" : "mt-3.5"
            } text-[2.05rem] leading-[1.1] text-balance text-texto lg:text-[2.5rem]`}
          >
            {negocio.nome}
          </Titulo>

          {negocio.frase ? (
            <p className="mt-2.5 max-w-[34ch] text-[1rem] leading-relaxed text-balance text-suave">
              {negocio.frase}
            </p>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
