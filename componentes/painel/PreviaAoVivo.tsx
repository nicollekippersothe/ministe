"use client";

import { useEffect, useState } from "react";

/**
 * A sua página de verdade, ao lado do formulário no computador, e grudada no
 * alto da tela no celular.
 *
 * **É a resposta ao "formato de painel, aproveitar os espaços" e ao "a
 * minivisualização não traz todas as infos".** O desenho abstrato do
 * `MapaDaPagina` respondia "onde" cada coisa cai, mas não mostrava o conteúdo.
 * Aqui a pessoa vê a página real tomando forma enquanto edita, e o vazio da
 * direita do monitor vira a própria página.
 *
 * **Por que um iframe, e não a `PaginaPublica` embutida direto.** As regras
 * `lg:` da página pública olham a janela, e não a caixa em que ela cai (está
 * escrito em app/painel/previa/page.tsx). Embutida num painel estreito, ela
 * montaria o desenho de monitor dentro de trezentos pixels, com foto cortada e
 * texto de duas palavras por linha. O iframe tem janela própria: a página
 * enxerga a largura dele, estreita, e monta o desenho de celular, que é o certo
 * para uma prévia ao lado do formulário. É o mesmo caminho que Carrd e Framer
 * usam para a prévia do editor.
 *
 * A moldura de celular deixa claro que aquilo é a página, e não mais um painel.
 * A prévia recarrega a cada `chave` nova: quando o formulário salva, a tela do
 * painel remonta com dados novos, a `chave` muda, e o iframe busca a página
 * atualizada. Não é ao vivo a cada tecla, é ao vivo a cada Salvar, que é o
 * momento em que o dado de verdade muda.
 */
export function PreviaAoVivo({
  chave,
  grande = false,
}: {
  chave: string;
  /** Miniatura maior no celular (180 por 300 em vez de 148 por 213). */
  grande?: boolean;
}) {
  /*
   * Escolher o formato do topo, o desenho dos botões, a letra ou uma cor atualiza a
   * prévia na hora, antes do Salvar. A tela de Aparência tem esses campos, e
   * o ouvinte reage a eles onde estiverem: os outros painéis não têm nenhum, e
   * para eles nada muda. O valor viaja na URL do iframe, e a página de prévia
   * o lê como rascunho em memória (app/painel/previa/page.tsx).
   */
  const [rascunho, setRascunho] = useState("");

  useEffect(() => {
    let espera: ReturnType<typeof setTimeout> | undefined;
    // As cores chegam em rajada enquanto o dedo arrasta no seletor, então a
    // prévia espera um instante antes de recarregar.
    function cor(e: Event) {
      const { name, valor } = (e as CustomEvent<{ name: string; valor: string }>).detail;
      clearTimeout(espera);
      espera = setTimeout(() => {
        setRascunho((antes) => {
          const p = new URLSearchParams(antes);
          p.set(name, valor);
          return p.toString();
        });
      }, 350);
    }
    window.addEventListener("escolha-do-painel", cor);
    const CAMPOS = ["topo", "botoes", "fonte", "tema"];
    function mudou(e: Event) {
      const alvo = e.target;
      if (!(alvo instanceof HTMLInputElement) || alvo.type !== "radio") return;
      if (!CAMPOS.includes(alvo.name) || !alvo.checked) return;
      setRascunho((antes) => {
        const p = new URLSearchParams(antes);
        // Tema pronto substitui as cores escolhidas uma a uma: o rascunho de
        // cor anterior sai, e o tema aparece como ele é.
        if (alvo.name === "tema") {
          for (const k of [...p.keys()]) if (k.startsWith("cor-")) p.delete(k);
        }
        p.set(alvo.name, alvo.value);
        return p.toString();
      });
    }
    document.addEventListener("change", mudou);
    return () => {
      document.removeEventListener("change", mudou);
      window.removeEventListener("escolha-do-painel", cor);
      clearTimeout(espera);
    };
  }, []);

  /*
   * No celular a prévia gruda no alto da tela, pequena, e é a mesma página do
   * monitor: cada toque num tema, topo, fonte ou botão aparece ali na hora, sem
   * rolar até o fim nem abrir outra tela (lei de Doherty: resposta em menos de
   * meio segundo mantém a pessoa no ritmo).
   *
   * Três estados: miniatura (o normal), recolhida (a pessoa pediu espaço, ou
   * abriu o teclado num campo de texto) e inteira (ocupa a tela toda, com o
   * botão de fechar no lugar do polegar). É um iframe só nos três estados e no
   * monitor: trocar de estado é só CSS, e a página dentro dele continua viva.
   */
  const [modo, setModo] = useState<"mini" | "recolhida" | "inteira">("mini");
  const [teclado, setTeclado] = useState(false);

  /*
   * Em tela de uma pergunta por vez (componentes/painel/Passos.tsx), o nome
   * da pergunta mora ao lado da miniatura, onde o olho já está. O passo chega
   * por evento, do mesmo jeito que as escolhas chegam.
   */
  const [passo, setPasso] = useState<{ atual: number; total: number; titulo: string } | null>(null);
  useEffect(() => {
    const ouvir = (e: Event) =>
      setPasso((e as CustomEvent<{ atual: number; total: number; titulo: string }>).detail);
    const ja = (window as unknown as { passoDoPainel?: { atual: number; total: number; titulo: string } }).passoDoPainel;
    if (ja) setPasso(ja);
    window.addEventListener("passo-do-painel", ouvir);
    return () => window.removeEventListener("passo-do-painel", ouvir);
  }, []);

  useEffect(() => {
    const DIGITA = /^(text|tel|url|email|search|number|password)$/;
    const digitando = (el: EventTarget | null) =>
      el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLInputElement && DIGITA.test(el.type));
    const entrou = (e: FocusEvent) => {
      if (digitando(e.target)) setTeclado(true);
    };
    const saiu = (e: FocusEvent) => {
      if (digitando(e.target)) setTeclado(false);
    };
    document.addEventListener("focusin", entrou);
    document.addEventListener("focusout", saiu);
    return () => {
      document.removeEventListener("focusin", entrou);
      document.removeEventListener("focusout", saiu);
    };
  }, []);

  useEffect(() => {
    if (modo !== "inteira") return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModo("mini");
    };
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", fechar);
    return () => {
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", fechar);
    };
  }, [modo]);

  const recolhida = modo === "recolhida" || (modo === "mini" && teclado);
  const inteira = modo === "inteira";
  const src = `/painel/previa?nua=1${rascunho ? `&${rascunho}` : ""}`;

  return (
    <div
      className={
        inteira
          ? "fixed inset-0 z-50 flex flex-col bg-fundo lg:sticky lg:inset-auto lg:top-8 lg:z-auto lg:block lg:bg-transparent"
          : `sticky top-0 z-30 order-first -mx-5 mb-2 flex items-start gap-4 border-b border-borda bg-fundo/95 px-5 py-2.5 backdrop-blur-sm lg:top-8 lg:order-none lg:mx-0 lg:mb-0 lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none ${recolhida ? "items-center" : ""}`
      }
    >
      <p className="mb-3 hidden text-sm font-medium text-suave lg:block">A sua página agora</p>

      {/* Cabeçalho do celular: o que é, e as duas saídas. */}
      <div
        className={
          inteira
            ? "flex items-center gap-3 border-b border-borda px-5 py-2 lg:hidden"
            : recolhida
              ? "flex flex-1 items-center gap-3 lg:hidden"
              : "order-last flex flex-1 flex-col items-start pt-1 lg:hidden"
        }
      >
        {passo && !inteira && !recolhida ? (
          <>
            <p className="text-sm font-medium text-suave">
              Passo {passo.atual} de {passo.total}
            </p>
            <h2 className="mt-1 text-2xl leading-tight font-semibold tracking-tight text-texto">
              {passo.titulo}
            </h2>
            <p className="mt-2 mb-1 text-sm leading-snug text-suave">
              Toque numa opção e veja aqui do lado.
            </p>
          </>
        ) : (
          <p className={`text-sm font-medium text-texto ${inteira || recolhida ? "flex-1" : ""}`}>
            {inteira ? "A sua página, inteira" : "A sua página agora"}
          </p>
        )}
        {inteira ? (
          <button
            type="button"
            onClick={() => setModo("mini")}
            className="inline-flex min-h-11 items-center rounded-full bg-texto px-5 text-sm font-semibold text-fundo"
          >
            Voltar a editar
          </button>
        ) : (
          <>
            {recolhida || passo ? null : (
              <p className="mt-1 mb-1 text-sm leading-snug text-suave">
                Muda a cada toque nas opções abaixo.
              </p>
            )}
            <button
              type="button"
              onClick={() => setModo("inteira")}
              className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-destaque underline underline-offset-4"
            >
              Ver inteira
            </button>
            {passo && !recolhida ? null : <button
              type="button"
              aria-expanded={!recolhida}
              onClick={() => {
                setTeclado(false);
                setModo(recolhida ? "mini" : "recolhida");
              }}
              className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-suave underline underline-offset-4"
            >
              {recolhida ? "Mostrar" : "Esconder"}
            </button>}
          </>
        )}
      </div>

      {/*
        A moldura. No monitor é o aparelho de 300 por 600, com bisel escuro e
        sombra funda. No celular, miniatura: a página monta numa janela de
        390 por 560 (o tamanho de um celular comum, então o desenho é o de
        celular) e encolhe para 38%, o bastante para ver cor, topo, fonte e
        botões sem tomar a tela da edição. Inteira, ocupa o resto da tela.
      */}
      <div
        className={
          inteira
            ? "min-h-0 flex-1 lg:mx-auto lg:w-[300px] lg:max-w-full lg:flex-none lg:rounded-[2.6rem] lg:bg-neutral-900 lg:p-[3px] lg:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.4)]"
            : `${recolhida ? "hidden lg:block" : ""} ${grande ? "h-[260px] w-[158px]" : "h-[213px] w-[148px]"} shrink-0 overflow-hidden rounded-[1.1rem] bg-neutral-900 p-[2px] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.45)] lg:mx-auto lg:h-auto lg:w-[300px] lg:max-w-full lg:rounded-[2.6rem] lg:p-[3px] lg:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.4)]`
        }
      >
        <iframe
          key={chave}
          src={src}
          title="Prévia da sua página"
          className={
            inteira
              ? "h-full w-full border-0 bg-fundo lg:h-[600px] lg:rounded-[2.4rem]"
              : `pointer-events-none w-[384px] origin-top-left ${grande ? "h-[640px] scale-[0.4]" : "h-[555px] scale-[0.38]"} rounded-[2.6rem] border-0 bg-fundo lg:pointer-events-auto lg:h-[600px] lg:w-full lg:scale-100 lg:rounded-[2.4rem]`
          }
        />
      </div>

      {/* Na miniatura o iframe não recebe toque: tocar nela abre inteira. */}
      {!inteira && !recolhida ? (
        <button
          type="button"
          onClick={() => setModo("inteira")}
          aria-label="Ver a página inteira"
          className={`absolute top-2.5 left-5 rounded-[1.1rem] lg:hidden ${grande ? "h-[260px] w-[158px]" : "h-[213px] w-[148px]"}`}
        />
      ) : null}
    </div>
  );
}
