"use client";

import { useId, useMemo, useState } from "react";
import {
  categoriaPorId,
  mesmoNome,
  procurar,
  receitaDe,
  type Receita,
} from "@/lib/categorias";
import { Pergunta } from "./Pergunta";

/**
 * O valor da antiga opção "Outro". Rascunhos guardados e o servidor ainda
 * podem trazê-lo, e os dois o tratam como "sem escolha".
 */
export const OUTRO = "outro";

/** A partir de quantas letras a busca vale a pena. Espelha lib/categorias. */
const MINIMO_BUSCA = 2;

/** Quantas sugestões cabem embaixo do campo sem empurrar o botão para longe. */
const SUGESTOES = 5;

/**
 * Os atalhos de quem ainda não escreveu nada. São ramos de quem trabalha por
 * conta própria, que é quem está no centro do produto (ver AGENTS.md), e
 * servem de exemplo do que dá para escrever: reconhecer é mais rápido que
 * lembrar.
 */
const ATALHOS = ["psicologia", "unhas", "fotografia", "personal", "confeitaria"];

/**
 * O que a escolha muda na página, em uma linha. Ler o efeito na hora faz a
 * pergunta parecer menos papelada.
 */
function resumo(receita: Receita): string {
  const precos = receita.mostrarPrecos
    ? "preço à vista"
    : "preço combinado na conversa";
  const ordem = receita.galeriaPrimeiro ? ", fotos na frente" : "";
  return `Começa com ${receita.tituloCatalogo}${ordem} e ${precos}.`;
}

/**
 * O ramo, num campo só.
 *
 * Antes eram três peças: uma busca, uma lista rolável de trinta e cinco rádios
 * dentro da página (rolagem dentro de rolagem, no celular), e um segundo campo
 * para escrever com as próprias palavras. No iPhone 13 isso somava mais de uma
 * tela de altura para uma pergunta opcional.
 *
 * Agora a pessoa escreve do jeito dela, e as sugestões da lista aparecem
 * embaixo enquanto ela digita. Tocar numa sugestão marca o ramo conhecido (que
 * monta a página e o JSON-LD); seguir sem tocar guarda o que ela escreveu. O
 * servidor ainda reconhece o texto que bate com o nome de um ramo, então quem
 * escreve "Lanchonete" inteiro chega no mesmo lugar, com ou sem JavaScript.
 *
 * O campo de texto é `categoria_livre` e a escolha vai num `hidden`
 * `categoria`. Sem JavaScript só o texto existe, e o servidor resolve.
 */
export function CampoCategoria({
  inicial = "",
  livreInicial = "",
  aoMudar,
  aoMudarLivre,
}: {
  inicial?: string;
  livreInicial?: string;
  /** O id do ramo marcado. Vazio enquanto nenhum foi marcado. */
  aoMudar?: (escolha: string) => void;
  /** O texto do campo, como a pessoa escreveu. */
  aoMudarLivre?: (livre: string) => void;
}) {
  const id = useId();
  const marcadaDeInicio = categoriaPorId(inicial === OUTRO ? null : inicial || null);
  const [selecionada, setSelecionada] = useState(marcadaDeInicio?.id ?? "");
  const [texto, setTexto] = useState(livreInicial || marcadaDeInicio?.nome || "");

  const filtrando = selecionada === "" && texto.trim().length >= MINIMO_BUSCA;
  const achados = useMemo(
    () => (filtrando ? procurar(texto).slice(0, SUGESTOES) : []),
    [texto, filtrando],
  );

  const receita = selecionada === "" ? null : receitaDe(selecionada);

  const escolher = (valor: string) => {
    setSelecionada(valor);
    aoMudar?.(valor);
  };

  const tocar = (idDoRamo: string) => {
    const ramo = categoriaPorId(idDoRamo);
    if (!ramo) return;
    escolher(ramo.id);
    setTexto(ramo.nome);
    aoMudarLivre?.(ramo.nome);
  };

  const limpar = () => {
    escolher("");
    setTexto("");
    aoMudarLivre?.("");
  };

  return (
    <div>
      <label htmlFor={`${id}-ramo`} className="block">
        <Pergunta numero={2} exemplo="opcional">
          O que você faz?
        </Pergunta>
      </label>

      <input
        id={`${id}-ramo`}
        name="categoria_livre"
        value={texto}
        onChange={(e) => {
          const novo = e.target.value;
          setTexto(novo);
          aoMudarLivre?.(novo);
          // Mexeu no texto de um ramo já marcado: a marcação só continua se
          // o texto ainda disser o nome dele.
          const ramo = categoriaPorId(selecionada || null);
          if (ramo && !mesmoNome(ramo.nome, novo)) escolher("");
        }}
        /*
         * Enter num campo solto manda o formulário, e no celular a tecla vira
         * "ir". Com uma sugestão só na tela, o Enter fica com ela; com várias,
         * só fecha o teclado e deixa a pessoa tocar.
         */
        onKeyDown={(e) => {
          if (e.key !== "Enter" || achados.length === 0) return;
          e.preventDefault();
          if (achados.length === 1) tocar(achados[0].id);
          else e.currentTarget.blur();
        }}
        minLength={2}
        maxLength={40}
        autoComplete="off"
        autoCapitalize="sentences"
        enterKeyHint="next"
        placeholder="unha, inglês, bolo, fotografia"
        aria-describedby={`${id}-ajuda`}
        className="mt-4 w-full scroll-mb-56 rounded-2xl border border-contorno bg-superficie px-4 py-3 text-[1rem] text-texto placeholder:text-suave"
      />

      {selecionada !== "" ? (
        <input type="hidden" name="categoria" value={selecionada} />
      ) : null}

      {/*
        As sugestões aparecem só enquanto há o que sugerir, como botões: cada
        um é alvo de toque de 44px e chega pelo Tab, sem papel de ARIA para
        manter em pé.
      */}
      {filtrando && achados.length > 0 ? (
        <ul aria-label="Ramos parecidos" className="mt-2 flex flex-wrap gap-2">
          {achados.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => tocar(c.id)}
                className="inline-flex min-h-11 items-center rounded-full border border-contorno bg-superficie px-4 text-[0.95rem] text-texto"
              >
                {c.nome}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {selecionada === "" && texto.trim() === "" ? (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-suave">
          Por exemplo:
          {ATALHOS.map((a) => {
            const ramo = categoriaPorId(a);
            return ramo ? (
              <button
                key={a}
                type="button"
                onClick={() => tocar(a)}
                className="inline-flex min-h-11 items-center rounded-full border border-contorno bg-superficie px-3.5 text-[0.95rem] text-texto"
              >
                {ramo.nome}
              </button>
            ) : null;
          })}
        </p>
      ) : null}

      {/*
        Região viva montada sempre, senão o leitor de tela perde o anúncio.
      */}
      <p
        id={`${id}-ajuda`}
        aria-live="polite"
        className="mt-2.5 flex flex-wrap items-center gap-x-2 text-sm text-suave"
      >
        {receita ? (
          <>
            <span>{resumo(receita)}</span>
            <button
              type="button"
              onClick={limpar}
              className="inline-flex min-h-11 items-center px-1 font-medium underline underline-offset-4"
            >
              Trocar
            </button>
          </>
        ) : filtrando && achados.length === 0 ? (
          "Fica escrito assim mesmo, do seu jeito."
        ) : (
          ""
        )}
      </p>
    </div>
  );
}
