"use client";

import { useEffect, useId, useRef, useState } from "react";

export type OpcaoDeFonte = {
  chave: string;
  nome: string;
  descricao: string;
  gratis: boolean;
  /** As classes que aplicam a letra (lib/fontes.ts), prontas do servidor. */
  classe: string;
};

/**
 * A letra da página num dropdown, com cada opção escrita na própria letra.
 *
 * Um `select` nativo não deixa desenhar cada linha com uma fonte diferente, e
 * o ponto de escolher letra é ver a letra. Por isso a lista é própria: botão
 * que abre uma lista (`listbox`) com setas, Home, End, Enter e Escape. A lista
 * fica fechada com `hidden`, então o navegador só busca o arquivo das letras
 * quando a pessoa abre; antes disso baixa só a escolhida.
 *
 * O formulário recebe a escolha por um campo escondido de nome `fonte`, o mesmo
 * de antes, e a prévia do celular é avisada por um evento da janela.
 */
export function SeletorDeFonte({
  opcoes,
  atual,
  nomeDoNegocio,
  podePagas,
}: {
  opcoes: OpcaoDeFonte[];
  atual: string;
  nomeDoNegocio: string;
  /** Verdadeiro quando o plano libera as letras do plano pago. */
  podePagas: boolean;
}) {
  const [escolha, setEscolha] = useState(atual);
  const [aberto, setAberto] = useState(false);
  const [foco, setFoco] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const id = useId();

  const liberada = (o: OpcaoDeFonte) => o.gratis || podePagas;
  const selecionada = opcoes.find((o) => o.chave === escolha) ?? opcoes[0];
  const gratis = opcoes.filter((o) => o.gratis);
  const pagas = opcoes.filter((o) => !o.gratis);
  const ordem = [...gratis, ...pagas];

  function escolher(o: OpcaoDeFonte) {
    if (!liberada(o)) return;
    setEscolha(o.chave);
    setAberto(false);
    botao.current?.focus();
    window.dispatchEvent(
      new CustomEvent("escolha-do-painel", { detail: { name: "fonte", valor: o.chave } }),
    );
  }

  // Fecha ao clicar fora.
  useEffect(() => {
    if (!aberto) return;
    function fora(e: MouseEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  // Ao abrir, o foco vai para a opção escolhida e ela entra à vista.
  useEffect(() => {
    if (!aberto) return;
    const i = Math.max(0, ordem.findIndex((o) => o.chave === escolha));
    setFoco(i);
    requestAnimationFrame(() => {
      lista.current
        ?.querySelector<HTMLElement>(`[data-indice="${i}"]`)
        ?.scrollIntoView({ block: "nearest" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  function aoTeclar(e: React.KeyboardEvent) {
    if (!aberto) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setAberto(true);
      }
      return;
    }
    const ir = (i: number) => {
      const n = Math.min(ordem.length - 1, Math.max(0, i));
      setFoco(n);
      lista.current
        ?.querySelector<HTMLElement>(`[data-indice="${n}"]`)
        ?.scrollIntoView({ block: "nearest" });
    };
    if (e.key === "ArrowDown") { e.preventDefault(); ir(foco + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); ir(foco - 1); }
    else if (e.key === "Home") { e.preventDefault(); ir(0); }
    else if (e.key === "End") { e.preventDefault(); ir(ordem.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); escolher(ordem[foco]); }
    else if (e.key === "Escape") { e.preventDefault(); setAberto(false); }
    else if (e.key === "Tab") setAberto(false);
  }

  function opcao(o: OpcaoDeFonte) {
    const i = ordem.indexOf(o);
    const ativa = o.chave === escolha;
    return (
      <li
        key={o.chave}
        role="option"
        id={`${id}-${o.chave}`}
        data-indice={i}
        data-fonte={o.chave}
        aria-selected={ativa}
        aria-disabled={!liberada(o)}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => escolher(o)}
        className={`${o.classe} rounded-xl px-3 py-2.5 ${
          foco === i ? "bg-fundo" : ""
        } ${liberada(o) ? "cursor-pointer" : "cursor-default opacity-60"}`}
      >
        <span className="titulo block text-[1.35rem] leading-tight text-texto">
          {nomeDoNegocio}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.1em] text-destaque uppercase">
          {o.nome}
          {ativa ? (
            <span className="rounded-full bg-aberto-fundo px-2 py-0.5 tracking-normal text-aberto-texto normal-case">
              sua fonte
            </span>
          ) : null}
          {!liberada(o) ? (
            <span className="rounded-full bg-fechado-fundo px-2 py-0.5 tracking-normal text-fechado-texto normal-case">
              plano pago
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block text-sm leading-snug font-normal text-suave normal-case tracking-normal">
          {o.descricao}
        </span>
      </li>
    );
  }

  return (
    <div ref={raiz} className="relative">
      <input type="hidden" name="fonte" value={escolha} />
      <button
        ref={botao}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-activedescendant={aberto ? `${id}-${ordem[foco]?.chave}` : undefined}
        aria-label={`Fonte da página: ${selecionada.nome}`}
        onClick={() => setAberto((a) => !a)}
        onKeyDown={aoTeclar}
        data-fonte={selecionada.chave}
        className={`${selecionada.classe} flex min-h-14 w-full items-center gap-3 rounded-2xl border border-borda bg-superficie px-4 py-3 text-left`}
      >
        <span className="min-w-0 flex-1">
          <span className="titulo block truncate text-[1.5rem] leading-tight text-texto">
            {nomeDoNegocio}
          </span>
          <span className="mt-0.5 block text-xs font-semibold tracking-[0.1em] text-destaque uppercase">
            {selecionada.nome}
          </span>
        </span>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={`h-5 w-5 shrink-0 text-suave transition-transform duration-150 ${aberto ? "rotate-180" : ""}`}
        >
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <ul
        ref={lista}
        id={`${id}-lista`}
        role="listbox"
        aria-label="Fontes da página"
        hidden={!aberto}
        className="absolute z-30 mt-2 max-h-[22rem] w-full overflow-y-auto rounded-2xl border border-borda bg-superficie p-2 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.3)]"
      >
        <li role="presentation" className="px-3 pt-1 pb-1 text-xs font-semibold tracking-[0.1em] text-suave uppercase">
          Para todo mundo
        </li>
        {gratis.map(opcao)}
        <li role="presentation" className="px-3 pt-3 pb-1 text-xs font-semibold tracking-[0.1em] text-suave uppercase">
          Plano pago ({pagas.length} fontes)
        </li>
        {pagas.map(opcao)}
      </ul>
    </div>
  );
}
