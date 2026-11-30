"use client";

import { useState } from "react";
import {
  CAMPOS_DE_COR,
  type CoresVisual,
  contraste,
  letraSobre,
  MIN_CONTRASTE,
  normalizarCor,
} from "@/lib/visual";

/**
 * As cinco cores, com um quadro de amostra que acompanha a digitação.
 *
 * Cada cor tem o seletor do aparelho e o campo de texto com o código, os dois
 * ligados. O formulário envia só o campo de texto (`cor-<chave>`), então
 * continua valendo com JavaScript desligado. Campo em branco quer dizer "usar a
 * cor do tema". O quadro usa as mesmas contas da página (lib/visual.ts), e o
 * aviso de contraste aparece antes de a pessoa salvar, que é quando ainda dá
 * para trocar a cor sem perder o resto.
 */
export function EditorDeCores({
  inicial,
  base,
  desligado,
}: {
  inicial: CoresVisual;
  /** As cores de fábrica do tema, para o quadro e o seletor abrirem nelas. */
  base: { fundo: string; cartao: string; texto: string; destaque: string };
  desligado: boolean;
}) {
  const [cores, setCores] = useState<Record<string, string>>(
    Object.fromEntries(CAMPOS_DE_COR.map((c) => [c.chave, inicial[c.chave] ?? ""])),
  );

  const valor = (chave: keyof typeof base) =>
    normalizarCor(cores[chave]) ?? base[chave];

  const fundo = valor("fundo")!;
  const cartao = valor("cartao")!;
  const texto = valor("texto")!;
  const destaque = valor("destaque")!;
  const links = normalizarCor(cores.links) ?? destaque;
  const botao = normalizarCor(cores.botao) ?? texto;
  const letraDoBotao = normalizarCor(cores.botaoTexto) ?? letraSobre(botao);

  const fraco = (cor: string) => contraste(cor, cartao) < MIN_CONTRASTE;
  const avisos = [
    fraco(texto) ? "o texto" : null,
    fraco(destaque) ? "o destaque" : null,
    fraco(links) ? "os links" : null,
    contraste(letraDoBotao, botao) < MIN_CONTRASTE ? "a letra do botão" : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex flex-1 flex-col gap-4">
        {CAMPOS_DE_COR.map((c) => {
          const atual = cores[c.chave];
          const valida = atual === "" || normalizarCor(atual) !== null;
          const id = `cor-${c.chave}`;
          return (
            <div key={c.chave}>
              <label htmlFor={id} className="block text-[0.95rem] font-medium text-texto">
                {c.nome}
              </label>
              <p className="mt-0.5 text-sm text-suave">{c.dica}</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`Escolher ${c.nome.toLowerCase()} no seletor`}
                  disabled={desligado}
                  value={
                    normalizarCor(atual) ??
                    (c.chave === "links"
                      ? destaque
                      : c.chave === "botao"
                        ? texto
                        : c.chave === "botaoTexto"
                          ? letraDoBotao
                          : base[c.chave])
                  }
                  onChange={(e) =>
                    setCores((v) => ({ ...v, [c.chave]: e.target.value }))
                  }
                  className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-borda bg-superficie p-1 disabled:opacity-50"
                />
                <input
                  id={id}
                  name={id}
                  type="text"
                  inputMode="text"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={7}
                  disabled={desligado}
                  placeholder="Cor do tema"
                  value={atual}
                  aria-invalid={!valida}
                  onChange={(e) =>
                    setCores((v) => ({ ...v, [c.chave]: e.target.value }))
                  }
                  className={`h-12 min-w-0 flex-1 rounded-xl border bg-superficie px-4 text-[1.05rem] text-texto disabled:opacity-50 ${
                    valida ? "border-borda" : "border-destaque"
                  }`}
                />
                {atual !== "" && !desligado ? (
                  <button
                    type="button"
                    onClick={() => setCores((v) => ({ ...v, [c.chave]: "" }))}
                    className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-suave underline underline-offset-4"
                  >
                    Limpar
                  </button>
                ) : null}
              </div>
              {!valida ? (
                <p className="mt-1.5 text-sm text-destaque">
                  Escreva com # e seis letras ou números, como #8f4451.
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="lg:sticky lg:top-8 lg:w-60 lg:shrink-0">
        <p className="mb-2 text-sm font-medium text-suave">Amostra</p>
        <div
          className="rounded-2xl p-4"
          style={{ background: fundo }}
          aria-hidden
        >
          <div
            className="rounded-xl p-4"
            style={{
              background: cartao,
              color: texto,
              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${texto} 14%, ${cartao})`,
            }}
          >
            <p className="text-lg font-bold">Seu nome</p>
            <p
              className="mt-1 text-sm"
              style={{ color: `color-mix(in srgb, ${texto} 68%, ${cartao})` }}
            >
              Uma frase sobre o seu trabalho.
            </p>
            <span
              className="mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                color: destaque,
                boxShadow: `inset 0 0 0 1px ${destaque}`,
              }}
            >
              Aberto agora
            </span>
            <p className="mt-3 text-sm font-medium underline" style={{ color: links }}>
              Meu Instagram
            </p>
            <span
              className="mt-3 flex h-10 items-center justify-center rounded-full text-sm font-semibold"
              style={{ background: botao, color: letraDoBotao }}
            >
              Chamar no WhatsApp
            </span>
          </div>
        </div>
        {avisos.length > 0 ? (
          <p
            role="status"
            className="mt-3 rounded-xl border border-destaque/40 bg-destaque/8 px-3 py-2.5 text-sm leading-relaxed text-destaque"
          >
            {avisos.join(" e ")} {avisos.length > 1 ? "ficam apagados" : "fica apagado"} sobre
            o cartão. A página usa o tema nessas cores até você escolher outra
            mais forte.
          </p>
        ) : null}
      </div>
    </div>
  );
}
