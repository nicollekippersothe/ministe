import { TelaComPrevia } from "@/componentes/painel/TelaComPrevia";
import Link from "next/link";
import { salvarAparencia, salvarVisual } from "../acoes";
import { EditorDeCores } from "@/componentes/painel/EditorDeCores";
import { BASE_DO_TEMA, BOTOES, lerVisual, TEMAS, TOPOS, VISUAL_PADRAO } from "@/lib/visual";
import { podePersonalizar } from "@/lib/plano";
import { Aviso } from "@/componentes/painel/Aviso";
import { BarraSalvar, Botao } from "@/componentes/painel/Campos";
import { doDono } from "@/lib/dados";
import {
  chaveEfetiva,
  type Combinacao,
  LISTA_GRATIS,
  LISTA_PAGAS,
  podeEscolherFonte,
} from "@/lib/fontes";
import { preco } from "@/lib/formato";
import { PLANOS } from "@/lib/pagamento";

import { exigirLogin } from "@/app/painel/vitrine";

export const dynamic = "force-dynamic";

export default async function Aparencia({
  searchParams,
}: {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}) {
  exigirLogin();
  const [negocio, params] = await Promise.all([doDono(), searchParams]);
  const pode = podeEscolherFonte(negocio.plano);
  const atual = chaveEfetiva(negocio.plano, negocio.fonte);
  const visual = negocio.visual ? lerVisual(negocio.visual) : VISUAL_PADRAO;
  const podeVisual = podePersonalizar(negocio.plano);
  const baseDoTema = BASE_DO_TEMA[negocio.tema] ?? BASE_DO_TEMA.areia;

  return (
    <TelaComPrevia chave={`${negocio.fonte}|${negocio.nome}|${JSON.stringify(negocio.visual ?? null)}`}>
      <main className="mt-6">
      {/*
        No computador a coluna da esquerda fica sempre à vista, com as seções
        e o estado da página, então o Voltar seria um segundo caminho
        para onde já dá para ir com um clique.
      */}
      <Link
        href="/painel"
        /* O respiro vem de dentro do alvo, e a margem negativa devolve o
           alinhamento: o dedo ganha 44 de altura sem o desenho mudar. */
        className="-ml-2 inline-flex min-h-11 items-center px-2 text-sm text-suave lg:hidden"
      >
        Voltar
      </Link>

      <h1 className="titulo mt-2 text-2xl text-texto">
        Aparência da página
      </h1>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-suave">
        Tema pronto, formato do topo, botões e letras valem para todo mundo. As
        cores escolhidas uma a uma são do plano pago. A prévia ao lado mostra a
        sua página enquanto você escolhe.
      </p>

      {!podeVisual ? (
        <p className="mt-4 rounded-xl border border-borda bg-superficie px-4 py-3.5 text-sm leading-relaxed text-suave">
          <strong className="font-semibold text-texto">
            A cor da página segue o tema.
          </strong>{" "}
          Escolher as cores faz parte do plano pago, a partir de{" "}
          {preco(PLANOS.mensal.valorCentavos)} por mês. O seletor abaixo mostra
          o que abre com a assinatura.{" "}
          <Link
            href="/painel/plano"
            className="font-medium text-destaque underline-offset-4 hover:underline"
          >
            Ver os planos
          </Link>
          .
        </p>
      ) : null}

      <Aviso salvo={params.salvo === "1"} erro={params.erro} />

      <form action={salvarVisual} className="mt-6 flex flex-col gap-8">
        <fieldset className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Tema pronto
          </legend>
          <p className="text-sm text-suave">
            Um conjunto de cores já combinadas, para a página ficar bonita em um
            toque. Vale para todo mundo.
          </p>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {TEMAS.map((t) => {
              const cores = BASE_DO_TEMA[t.valor];
              return (
                <label
                  key={t.valor}
                  className={`flex cursor-pointer gap-3 rounded-2xl border bg-superficie p-4 ${
                    negocio.tema === t.valor ? "border-destaque" : "border-borda"
                  }`}
                >
                  <input
                    type="radio"
                    name="tema"
                    value={t.valor}
                    defaultChecked={negocio.tema === t.valor}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-medium text-texto">{t.nome}</span>
                      <span aria-hidden className="flex">
                        {[cores.fundo, cores.cartao, cores.texto, cores.destaque].map((c, i) => (
                          <span
                            key={i}
                            className="-ml-1 h-4 w-4 rounded-full border border-borda first:ml-0"
                            style={{ background: c }}
                          />
                        ))}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-suave">
                      {t.descricao}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Formato do topo
          </legend>
          <p className="text-sm text-suave">
            Com foto redonda ou em arco, o topo mostra a sua logo. Quem só enviou
            a capa vê a capa ali.
          </p>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {TOPOS.map((t) => (
              <label
                key={t.valor}
                className={`flex cursor-pointer gap-3 rounded-2xl border bg-superficie p-4 ${
                  visual.topo === t.valor ? "border-destaque" : "border-borda"}`}
              >
                <input
                  type="radio"
                  name="topo"
                  value={t.valor}
                  defaultChecked={visual.topo === t.valor}
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
                />
                <span>
                  <span className="block font-medium text-texto">{t.nome}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-suave">
                    {t.descricao}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset disabled={!podeVisual} className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Cores
          </legend>
          <p className="text-sm text-suave">
            Toque na amostra para escolher. A página confere a leitura: cor
            apagada sobre o cartão volta para a do tema. A cor do botão fica em
            Links e botões, junto do botão.
          </p>
          <div className="mt-2">
            <EditorDeCores
              inicial={visual.cores}
              base={baseDoTema}
              desligado={!podeVisual}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Botões
          </legend>
          <div className="flex flex-wrap gap-2">
            {BOTOES.map((b) => (
              <label
                key={b.valor}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border bg-superficie px-4 ${
                  visual.botoes === b.valor ? "border-destaque" : "border-borda"}`}
              >
                <input
                  type="radio"
                  name="botoes"
                  value={b.valor}
                  defaultChecked={visual.botoes === b.valor}
                  className="h-5 w-5 accent-[var(--c-destaque)]"
                />
                <span className="text-texto">{b.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <BarraSalvar>
          <div className="flex flex-col items-start gap-1">
            <Botao type="submit">Salvar</Botao>
            <button
              type="submit"
              name="acao"
              value="padrao"
              formNoValidate
              className="inline-flex min-h-11 items-center text-sm font-medium text-suave underline underline-offset-4"
            >
              Voltar ao visual do tema
            </button>
          </div>
        </BarraSalvar>
      </form>

      <h2 className="mt-12 text-lg font-semibold tracking-tight text-texto">
        Letras da sua página
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-suave">
        Cada opção aparece escrita com a própria letra e com o nome do seu
        negócio. Quem visita a página carrega só a letra escolhida.
      </p>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-suave">
        São {LISTA_GRATIS.length} letras para todo mundo e mais{" "}
        {LISTA_PAGAS.length} no plano pago.
        {!pode ? (
          <>
            {" "}
            <Link
              href="/painel/plano"
              className="font-medium text-destaque underline-offset-4 hover:underline"
            >
              Ver os planos
            </Link>
            .
          </>
        ) : null}
      </p>

      <form action={salvarAparencia} className="mt-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Escolha a combinação de letras</legend>

          {LISTA_GRATIS.map((c) => (
            <OpcaoDeLetra
              key={c.chave}
              c={c}
              nome={negocio.nome}
              atual={atual}
              liberada
            />
          ))}

          <details className="group mt-2 rounded-2xl border border-borda bg-superficie/40 px-4 open:pb-4">
            <summary className="-mx-4 flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="text-[0.95rem] font-semibold text-texto">
                Mais {LISTA_PAGAS.length} letras do plano pago
              </span>
              <span className="rounded-full bg-fechado-fundo px-2 py-0.5 text-xs font-semibold text-fechado-texto">
                {pode ? "liberadas" : "plano pago"}
              </span>
            </summary>
            <div className="mt-2 flex flex-col gap-3">
              {LISTA_PAGAS.map((c) => (
                <OpcaoDeLetra
                  key={c.chave}
                  c={c}
                  nome={negocio.nome}
                  atual={atual}
                  liberada={pode}
                />
              ))}
            </div>
          </details>
        </fieldset>

        <BarraSalvar>
          <Botao type="submit">Salvar</Botao>
        </BarraSalvar>
      </form>
      </main>
    </TelaComPrevia>
  );
}

/**
 * Uma letra da lista, escrita com ela mesma. A lista do plano pago mora numa
 * dobra fechada, e o navegador só busca o arquivo da letra quando ela aparece.
 */
function OpcaoDeLetra({
  c,
  nome,
  atual,
  liberada,
}: {
  c: Combinacao;
  nome: string;
  atual: string;
  liberada: boolean;
}) {
  const id = `fonte-${c.chave}`;
  return (
    <div
      data-fonte={c.chave}
      className={`rounded-2xl border bg-superficie ${c.classe} ${
        atual === c.chave ? "border-destaque" : "border-borda"
      } ${!liberada ? "opacity-70" : ""}`}
    >
      <label
        htmlFor={id}
        className={`flex gap-3 p-4 ${liberada ? "cursor-pointer" : ""}`}
      >
        <input
          id={id}
          type="radio"
          name="fonte"
          value={c.chave}
          defaultChecked={atual === c.chave}
          disabled={!liberada}
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
        />
        <span className="min-w-0 flex-1">
          <span className="titulo block text-[1.6rem] leading-tight text-texto">
            {nome}
          </span>
          <span className="mt-2 flex items-center gap-2 text-xs font-semibold tracking-[0.1em] text-destaque uppercase">
            {c.nome}
            {atual === c.chave ? (
              <span className="rounded-full bg-aberto-fundo px-2 py-0.5 tracking-normal text-aberto-texto normal-case">
                sua letra
              </span>
            ) : null}
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-suave">
            {c.descricao}
          </span>
        </span>
      </label>
    </div>
  );
}
