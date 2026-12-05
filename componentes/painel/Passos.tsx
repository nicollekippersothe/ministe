"use client";

import Link from "next/link";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Uma pergunta por tela, no celular. No computador, todas de uma vez.
 *
 * Pedido da dona do produto ("estilo quiz, cada pergunta em uma tela, com
 * espaço para responder e ver refletido"), e é o padrão "uma coisa por página"
 * do GOV.UK, que a equipe deles testou em celular: menos coisa na tela, menos
 * erro, e a prévia ganha espaço para mostrar o efeito de cada toque.
 *
 * Todos os passos continuam dentro do mesmo `form`, só escondidos por CSS. Então
 * o Salvar do último passo leva tudo, e o que a pessoa escolheu num passo
 * continua escolhido ao voltar. Nada aqui é obrigatório: cada passo já abre
 * com a escolha que vale hoje, e "Próximo" sem mexer é o mesmo que pular.
 *
 * O progresso é exato (o número de passos é fixo) e cada risco da barra é um
 * botão, para quem quer ir direto à fonte sem passar pelo tema.
 */
export function Passos({
  titulos,
  final,
  sair,
  enviar = "Salvar",
  atalho = true,
  rodape,
  aoMudar,
  margem = "-mx-5 px-5",
  children,
}: {
  /** O texto do botão que envia, no último passo. */
  enviar?: string;
  /** Se o alto da tela ganha o envio direto, para quem só queria uma coisa. */
  atalho?: boolean;
  /** O que fica embaixo dos botões em todos os passos (ex.: a porta de entrar). */
  rodape?: ReactNode;
  /** Avisa quem está em volta do passo da vez, para a prévia acompanhar. */
  aoMudar?: (atual: number) => void;
  /** A sangria da barra de baixo, igual ao respiro lateral da tela. */
  margem?: string;
  /** Para onde o "Voltar" do primeiro passo leva. */
  sair?: string;
  /** O nome curto de cada passo, na ordem, para a barra de progresso. */
  titulos: string[];
  /** O que vai no último passo, ao lado do Salvar (ex.: voltar ao padrão). */
  final?: ReactNode;
  children: ReactNode;
}) {
  const passos = Children.toArray(children);
  const [atual, setAtual] = useState(0);
  const titulo = useRef<HTMLParagraphElement>(null);
  const caixas = useRef<(HTMLDivElement | null)[]>([]);
  const ultimo = atual === passos.length - 1;

  useEffect(() => {
    aoMudar?.(atual);
  }, [atual, aoMudar]);

  // Conta à prévia qual é a pergunta da vez, para ela escrever ao lado.
  useEffect(() => {
    const detail = { atual: atual + 1, total: passos.length, titulo: titulos[atual] };
    // Guardado também na janela: na montagem, este efeito roda antes do
    // ouvinte da prévia existir, e ela lê daqui ao nascer.
    (window as unknown as { passoDoPainel?: typeof detail }).passoDoPainel = detail;
    window.dispatchEvent(new CustomEvent("passo-do-painel", { detail }));
  }, [atual, passos.length, titulos]);

  // Saindo desta tela, as outras telas com prévia voltam ao normal.
  useEffect(
    () => () => {
      delete (window as unknown as { passoDoPainel?: unknown }).passoDoPainel;
      window.dispatchEvent(new CustomEvent("passo-do-painel", { detail: null }));
    },
    [],
  );

  const ir = (i: number) => {
    /*
     * Seguir adiante confere o passo da vez, com a mensagem do próprio
     * navegador. Sem isso o nome obrigatório vazio só reclamava no envio, com
     * o campo escondido num passo de trás, e o navegador recusa mostrar a
     * mensagem num campo invisível: o botão parecia quebrado.
     */
    if (i > atual) {
      const campos = caixas.current[atual]?.querySelectorAll<HTMLInputElement>(
        "input, select, textarea",
      );
      for (const campo of campos ?? []) {
        if (!campo.checkValidity()) {
          campo.reportValidity();
          return;
        }
      }
    }
    setAtual(i);
    // O foco vai para o nome do passo, que o leitor de tela anuncia, e a tela
    // volta ao alto, onde a prévia mostra o resultado.
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      titulo.current?.focus({ preventScroll: true });
    });
  };

  /*
   * Enter num campo de texto, no celular, leva ao passo seguinte. Sem isso ele
   * mandava o formulário inteiro do primeiro passo, e a pessoa pulava as
   * perguntas que nem tinha visto. No computador tudo está na tela, e o Enter
   * continua enviando.
   */
  const aoTeclar = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" || e.defaultPrevented || ultimo) return;
    const alvo = e.target as HTMLElement;
    if (!(alvo instanceof HTMLInputElement)) return;
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    e.preventDefault();
    ir(atual + 1);
  };

  return (
    <div onKeyDown={aoTeclar} className="contents">
      {/*
        Sem JavaScript, nenhum passo fica escondido: as perguntas aparecem
        todas, uma embaixo da outra, e a barra de passos some. O formulário
        continua enviando igual, que é a regra do cadastro.
      */}
      <noscript>
        <style>{`[data-passo]{display:block!important}[data-passos]{display:none!important}[data-sem-script]{display:block!important}`}</style>
      </noscript>
      <div data-passos className="flex items-center gap-3 lg:hidden">
        <p ref={titulo} tabIndex={-1} aria-live="polite" className="sr-only">
          Passo {atual + 1} de {passos.length}: {titulos[atual]}
        </p>
        <div className="flex flex-1 gap-1.5">
          {titulos.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => ir(i)}
              aria-label={`Ir para ${t}`}
              aria-current={i === atual ? "step" : undefined}
              className="flex h-11 flex-1 items-center"
            >
              <span
                className={`h-1.5 w-full rounded-full ${i <= atual ? "bg-texto" : "bg-borda"}`}
              />
            </button>
          ))}
        </div>
        {/* Para quem só queria trocar uma coisa: salva sem passar pelo resto. */}
        {atalho && !ultimo ? (
          <button
            type="submit"
            className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-destaque underline underline-offset-4"
          >
            Salvar
          </button>
        ) : null}
      </div>

      {passos.map((passo, i) => (
        <div
          key={i}
          data-passo
          ref={(el) => {
            caixas.current[i] = el;
          }}
          className={i === atual ? "" : "hidden lg:block"}
        >
          {passo}
        </div>
      ))}

      {/* A barra do celular: voltar, e seguir ou salvar. */}
      <div
        data-passos
        className={`sticky inset-x-0 bottom-0 z-20 ${margem} mt-2 border-t border-borda bg-fundo/95 pt-3 backdrop-blur-sm lg:hidden`}
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div className="flex gap-3">
          {atual > 0 ? (
            <button
              type="button"
              onClick={() => ir(atual - 1)}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-borda bg-superficie px-5 font-medium text-texto"
            >
              Voltar
            </button>
          ) : sair ? (
            <Link
              href={sair}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-borda bg-superficie px-5 font-medium text-texto"
            >
              Voltar
            </Link>
          ) : null}
          {/*
            As chaves diferentes fazem do Salvar e do Próximo dois botões, e
            não um só que troca de tipo. Trocando no meio do toque, o mesmo
            elemento virava "submit" antes da ação padrão do clique, e o
            Próximo do penúltimo passo enviava o formulário.
          */}
          {ultimo ? (
            <button
              key="salvar"
              type="submit"
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-texto px-5 font-semibold text-superficie"
            >
              {enviar}
            </button>
          ) : (
            <button
              key="proximo"
              type="button"
              onClick={() => ir(atual + 1)}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-texto px-5 font-semibold text-superficie"
            >
              Próximo: {titulos[atual + 1]}
            </button>
          )}
        </div>
        {ultimo && final ? <div className="mt-1">{final}</div> : null}
        {rodape}
      </div>
    </div>
  );
}
