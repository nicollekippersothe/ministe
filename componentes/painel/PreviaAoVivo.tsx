"use client";

import { useEffect, useState } from "react";

/**
 * A sua página de verdade, ao lado do formulário, no computador.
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
export function PreviaAoVivo({ chave }: { chave: string }) {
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

  return (
    <div className="hidden lg:sticky lg:top-8 lg:block">
      <p className="mb-3 text-sm font-medium text-suave">A sua página agora</p>
      {/*
        A moldura de celular. A largura de 320 é a de um celular pequeno, que é
        onde a maioria abre a página, e cabe na coluna da direita sem apertar o
        formulário. O `overflow-hidden` mais o raio recortam o iframe no formato
        do aparelho.
      */}
      {/*
        A moldura de celular, refinada para padrão Apple: bisel fino e escuro em
        vez da borda grossa, cantos bem arredondados, e uma sombra funda e sem
        cor que faz o aparelho pousar na tela. O `p-[3px]` é o bisel; o miolo é
        recortado no formato do aparelho pelo raio de dentro.
      */}
      <div className="mx-auto w-[300px] max-w-full rounded-[2.6rem] bg-neutral-900 p-[3px] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.4)]">
        <iframe
          key={chave}
          src={`/painel/previa?nua=1${rascunho ? `&${rascunho}` : ""}`}
          title="Prévia da sua página"
          loading="lazy"
          className="h-[600px] w-full rounded-[2.4rem] border-0 bg-fundo"
        />
      </div>
    </div>
  );
}
