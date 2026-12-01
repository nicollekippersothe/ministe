"use client";

import { useEffect, useRef, useState } from "react";
import { normalizarCor } from "@/lib/visual";

/**
 * Uma cor escolhida no seletor do aparelho, sem campo para digitar.
 *
 * O campo de texto com "Cor do tema" escrito dentro parecia um pedido de
 * digitação, e a pessoa não sabia o que colocar ali. Agora há só a amostra
 * clicável (abre o seletor de cores do celular ou do computador) e, ao lado, o
 * estado dito em palavras: "Cor do tema" ou o código da cor escolhida. Voltar
 * ao tema é um botão, e não apagar um campo.
 *
 * O formulário recebe a cor por um campo escondido de nome `name`, vazio quando
 * vale a cor do tema. É o mesmo contrato do campo antigo, então as ações do
 * servidor continuam lendo `cor-<chave>`.
 */
export function SeletorDeCor({
  name,
  nome,
  dica,
  inicial,
  padrao,
  desligado = false,
  aoMudar,
}: {
  name: string;
  nome: string;
  dica?: string;
  /** A cor gravada, ou nulo quando vale a do tema. */
  inicial: string | null;
  /** A cor que o tema usa hoje, para a amostra abrir nela. */
  padrao: string;
  desligado?: boolean;
  /** Avisa quem desenha a amostra, com nulo quando volta ao tema. */
  aoMudar?: (cor: string | null) => void;
}) {
  const [cor, setCor] = useState<string | null>(normalizarCor(inicial));
  const id = `seletor-${name}`;

  // A função de fora muda a cada render. Guardada numa ref, o ouvinte abaixo
  // registra uma vez só: recriado a cada render, ele perdia os seletores
  // seguintes no meio do mesmo evento.
  const aviso = useRef(aoMudar);
  useEffect(() => {
    aviso.current = aoMudar;
  });

  // Escolher um tema pronto, na mesma tela, devolve esta cor ao tema.
  useEffect(() => {
    function tema(e: Event) {
      const alvo = e.target;
      if (alvo instanceof HTMLInputElement && alvo.type === "radio" && alvo.name === "tema" && alvo.checked) {
        setCor(null);
        aviso.current?.(null);
      }
    }
    document.addEventListener("change", tema);
    return () => document.removeEventListener("change", tema);
  }, []);

  function mudar(nova: string | null) {
    setCor(nova);
    aoMudar?.(nova);
    // Avisa a prévia do celular, que mostra a cor na página de verdade.
    window.dispatchEvent(
      new CustomEvent("escolha-do-painel", { detail: { name, valor: nova ?? "" } }),
    );
  }

  return (
    <div>
      <label htmlFor={id} className="block text-[0.95rem] font-medium text-texto">
        {nome}
      </label>
      {dica ? <p className="mt-0.5 text-sm text-suave">{dica}</p> : null}
      <input type="hidden" name={name} value={cor ?? ""} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          id={id}
          type="color"
          disabled={desligado}
          value={cor ?? normalizarCor(padrao) ?? "#000000"}
          onChange={(e) => mudar(e.target.value)}
          className="h-11 w-16 shrink-0 cursor-pointer rounded-full border border-borda bg-superficie p-1 disabled:cursor-default disabled:opacity-50"
        />
        <span className="text-sm text-suave">
          {cor ? (
            <span className="font-medium tabular-nums text-texto">{cor}</span>
          ) : (
            "Cor do tema"
          )}
        </span>
        {cor && !desligado ? (
          <button
            type="button"
            onClick={() => mudar(null)}
            className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-suave underline underline-offset-4"
          >
            Voltar à cor do tema
          </button>
        ) : null}
      </div>
    </div>
  );
}
