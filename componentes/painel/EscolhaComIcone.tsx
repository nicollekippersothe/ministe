"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconeAbrirLista, IconeDoLink } from "@/componentes/Icones";
import { CLASSE_CAMPO } from "./Campos";
import type { IconeLink } from "@/lib/tipos";

/**
 * A lista de ícones de um link, com o desenho de cada um ao lado do nome.
 *
 * O `select` nativo não desenha nada dentro das opções, e escolher "Mapa" ou
 * "iFood ou delivery" só pelo nome obriga a pessoa a salvar para descobrir como
 * o botão fica. Aqui o desenho aparece no botão fechado e em cada linha.
 *
 * Envia o valor por um campo oculto com o mesmo `name` do antigo `select`, então
 * as ações do servidor (`link-N-icone`, `novo-icone`) seguem lendo igual.
 * Teclado: seta para cima e para baixo percorrem, Enter ou espaço escolhem,
 * Esc fecha e devolve o foco ao botão.
 */
export function EscolhaComIcone({
  id,
  rotulo,
  valor,
  opcoes,
}: {
  id: string;
  rotulo: string;
  valor: IconeLink;
  opcoes: Array<{ valor: IconeLink; rotulo: string }>;
}) {
  const lista = useId();
  const [escolhido, setEscolhido] = useState<IconeLink>(valor);
  const [aberto, setAberto] = useState(false);
  const [foco, setFoco] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const oculto = useRef<HTMLInputElement>(null);
  const primeira = useRef(true);

  /*
   * Quem escuta o formulário (a prévia viva dos botões em LinksEBotoes) lê o
   * evento que sobe do campo. Um `input` oculto não dispara nenhum quando o
   * React troca o valor, então a escolha avisa à mão, depois de o valor novo
   * estar no campo.
   */
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    oculto.current?.dispatchEvent(new Event("input", { bubbles: true }));
    oculto.current?.dispatchEvent(new Event("change", { bubbles: true }));
  }, [escolhido]);

  const atual = opcoes.find((o) => o.valor === escolhido) ?? opcoes[0];

  // Clicar fora fecha.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  function abrir() {
    setFoco(Math.max(0, opcoes.findIndex((o) => o.valor === escolhido)));
    setAberto(true);
  }

  function escolher(i: number) {
    setEscolhido(opcoes[i].valor);
    setAberto(false);
    botao.current?.focus();
  }

  function aoTeclar(e: React.KeyboardEvent) {
    if (!aberto) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        abrir();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFoco((f) => Math.min(opcoes.length - 1, f + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFoco((f) => Math.max(0, f - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      escolher(foco);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setAberto(false);
    } else if (e.key === "Tab") {
      setAberto(false);
    }
  }

  return (
    <div ref={raiz} className="relative" onKeyDown={aoTeclar}>
      <span id={`${id}-rotulo`} className="mb-2 block text-sm font-medium text-texto">
        {rotulo}
      </span>
      <input ref={oculto} type="hidden" name={id} value={escolhido} />

      <button
        ref={botao}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={lista}
        aria-labelledby={`${id}-rotulo ${id}`}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        className={`${CLASSE_CAMPO} border-contorno flex h-[3.4375rem] w-full items-center gap-3 pr-11 text-left`}
      >
        <IconeDoLink icone={atual.valor} className="h-5 w-5 shrink-0 text-destaque" />
        <span className="truncate">{atual.rotulo}</span>
      </button>
      <IconeAbrirLista className="pointer-events-none absolute right-3.5 bottom-[1.0625rem] h-5 w-5 text-suave" />

      {aberto ? (
        <ul
          id={lista}
          role="listbox"
          aria-labelledby={`${id}-rotulo`}
          className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-2xl border border-borda bg-superficie p-1.5 shadow-lg"
        >
          {opcoes.map((o, i) => (
            <li
              key={o.valor}
              role="option"
              aria-selected={o.valor === escolhido}
              onPointerEnter={() => setFoco(i)}
              onClick={() => escolher(i)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-[1rem] text-texto ${
                i === foco ? "bg-fundo" : ""
              } ${o.valor === escolhido ? "font-semibold" : ""}`}
            >
              <IconeDoLink icone={o.valor} className="h-5 w-5 shrink-0 text-destaque" />
              <span>{o.rotulo}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
