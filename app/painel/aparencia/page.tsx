import { TelaComPrevia } from "@/componentes/painel/TelaComPrevia";
import Link from "next/link";
import { salvarAparencia, salvarVisual } from "../acoes";
import { EditorDeCores } from "@/componentes/painel/EditorDeCores";
import { BASE_DO_TEMA, BOTOES, lerVisual, TOPOS, VISUAL_PADRAO } from "@/lib/visual";
import { podePersonalizar } from "@/lib/plano";
import { Aviso } from "@/componentes/painel/Aviso";
import { BarraSalvar, Botao } from "@/componentes/painel/Campos";
import { doDono } from "@/lib/dados";
import { FONTE_PADRAO, LISTA_COMBINACOES, podeEscolherFonte } from "@/lib/fontes";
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
  const atual = pode ? negocio.fonte : FONTE_PADRAO;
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
        Formato do topo, cores, botões e letras. A prévia ao lado mostra a sua
        página depois de cada Salvar.
      </p>

      {!podeVisual ? (
        <p className="mt-4 rounded-xl border border-borda bg-superficie px-4 py-3.5 text-sm leading-relaxed text-suave">
          <strong className="font-semibold text-texto">
            Sua página usa o visual do tema.
          </strong>{" "}
          Cores, formato do topo e botões fazem parte do plano pago, a partir de{" "}
          {preco(PLANOS.mensal.valorCentavos)} por mês. Os campos abaixo
          mostram o que abre com a assinatura.{" "}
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
        <fieldset disabled={!podeVisual} className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Formato do topo
          </legend>
          <p className="text-sm text-suave">
            Com foto redonda ou em arco, a imagem do topo é a sua logo. Sem logo,
            a capa ocupa o lugar dela.
          </p>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {TOPOS.map((t) => (
              <label
                key={t.valor}
                className={`flex gap-3 rounded-2xl border bg-superficie p-4 ${
                  podeVisual ? "cursor-pointer" : "opacity-60"
                } ${visual.topo === t.valor ? "border-destaque" : "border-borda"}`}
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
            Campo em branco usa a cor do tema. A página confere a leitura: cor
            apagada sobre o cartão volta para a do tema.
          </p>
          <div className="mt-2">
            <EditorDeCores
              inicial={visual.cores}
              base={baseDoTema}
              desligado={!podeVisual}
            />
          </div>
        </fieldset>

        <fieldset disabled={!podeVisual} className="flex flex-col gap-3">
          <legend className="text-lg font-semibold tracking-tight text-texto">
            Botões
          </legend>
          <div className="flex flex-wrap gap-2">
            {BOTOES.map((b) => (
              <label
                key={b.valor}
                className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border bg-superficie px-4 ${
                  podeVisual ? "cursor-pointer" : "opacity-60"
                } ${visual.botoes === b.valor ? "border-destaque" : "border-borda"}`}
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

        {podeVisual ? (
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
        ) : null}
      </form>

      <h2 className="mt-12 text-lg font-semibold tracking-tight text-texto">
        Letras da sua página
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-suave">
        Cada opção aparece escrita com a própria letra e com o nome do seu
        negócio. Apenas a escolhida é carregada por quem visita a página.
      </p>

      {!pode ? (
        <p className="mt-4 rounded-xl border border-borda bg-superficie px-4 py-3.5 text-sm leading-relaxed text-suave">
          <strong className="font-semibold text-texto">
            Sua página usa a letra padrão.
          </strong>{" "}
          Escolher outra faz parte do plano pago, a partir de{" "}
          {preco(PLANOS.mensal.valorCentavos)} por mês. As opções abaixo mostram
          como o nome do seu negócio ficaria em cada uma.{" "}
          <Link
            href="/painel/plano"
            className="font-medium text-destaque underline-offset-4 hover:underline"
          >
            Ver os planos
          </Link>
          .
        </p>
      ) : null}

      <form action={salvarAparencia} className="mt-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Escolha a combinação de letras</legend>

          {LISTA_COMBINACOES.map((c) => {
            const id = `fonte-${c.chave}`;
            return (
              <div
                key={c.chave}
                data-fonte={c.chave}
                className={`rounded-2xl border bg-superficie ${c.classe} ${
                  atual === c.chave ? "border-destaque" : "border-borda"
                } ${!pode && atual !== c.chave ? "opacity-60" : ""}`}
              >
                <label
                  htmlFor={id}
                  className={`flex gap-3 p-4 ${pode ? "cursor-pointer" : ""}`}
                >
                  <input
                    id={id}
                    type="radio"
                    name="fonte"
                    value={c.chave}
                    defaultChecked={atual === c.chave}
                    disabled={!pode}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="titulo block text-[1.6rem] leading-tight text-texto">
                      {negocio.nome}
                    </span>
                    <span className="mt-2 flex items-center gap-2 text-xs font-semibold tracking-[0.1em] text-destaque uppercase">
                      {c.nome}
                      {!pode && c.chave === FONTE_PADRAO ? (
                        <span className="rounded-full bg-aberto-fundo px-2 py-0.5 tracking-normal text-aberto-texto normal-case">
                          sua letra
                        </span>
                      ) : null}
                      {!pode && c.chave !== FONTE_PADRAO ? (
                        <span className="rounded-full bg-fechado-fundo px-2 py-0.5 tracking-normal text-fechado-texto normal-case">
                          plano pago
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
          })}
        </fieldset>

        {pode ? (
          <BarraSalvar>
            <Botao type="submit">Salvar</Botao>
          </BarraSalvar>
        ) : null}
      </form>
      </main>
    </TelaComPrevia>
  );
}
