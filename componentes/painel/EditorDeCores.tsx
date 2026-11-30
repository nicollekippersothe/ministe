"use client";

import { useState } from "react";
import { SeletorDeCor } from "./SeletorDeCor";
import {
  CAMPOS_DE_COR,
  type CoresVisual,
  contraste,
  letraSobre,
  MIN_CONTRASTE,
  normalizarCor,
} from "@/lib/visual";

/**
 * As quatro cores da página (fundo, cartão, texto e destaque). A amostra é a
 * própria prévia do celular, ao lado, que muda a cada escolha. A cor do botão e a dos links ficam junto do
 * botão e da lista de links.
 *
 * Cada cor é um seletor do aparelho (ver SeletorDeCor). Vazio quer dizer "usar a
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-1 flex-col gap-5">
        {CAMPOS_DE_COR.filter((c) => c.onde === "aparencia").map((c) => (
          <SeletorDeCor
            key={c.chave}
            name={`cor-${c.chave}`}
            nome={c.nome}
            dica={c.dica}
            inicial={inicial[c.chave]}
            padrao={base[c.chave as keyof typeof base]}
            desligado={desligado}
            aoMudar={(cor) => setCores((v) => ({ ...v, [c.chave]: cor ?? "" }))}
          />
        ))}
      </div>

      {avisos.length > 0 ? (
        <p
          role="status"
          className="rounded-xl border border-destaque/40 bg-destaque/8 px-3 py-2.5 text-sm leading-relaxed text-destaque"
        >
          {avisos.join(" e ")} {avisos.length > 1 ? "ficam apagados" : "fica apagado"} sobre
          o cartão. A página usa o tema nessas cores até você escolher outra
          mais forte.
        </p>
      ) : null}
    </div>
  );
}
