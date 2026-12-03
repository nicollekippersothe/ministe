import { TelaComPrevia } from "@/componentes/painel/TelaComPrevia";
import Link from "next/link";
import { salvarVisual } from "../acoes";
import { EditorDeCores } from "@/componentes/painel/EditorDeCores";
import { BASE_DO_TEMA, BOTOES, lerVisual, TEMAS, TOPOS, VISUAL_PADRAO } from "@/lib/visual";
import { podePersonalizar } from "@/lib/plano";
import { Aviso } from "@/componentes/painel/Aviso";
import { Passos } from "@/componentes/painel/Passos";
import { SeletorDeFonte } from "@/componentes/painel/SeletorDeFonte";
import { BarraSalvar, Botao } from "@/componentes/painel/Campos";
import { doDono } from "@/lib/dados";
import {
  chaveEfetiva,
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
    <TelaComPrevia grande chave={`${negocio.fonte}|${negocio.nome}|${JSON.stringify(negocio.visual ?? null)}`}>
      <main className="mt-2 lg:mt-6">

      <h1 className="titulo mt-2 hidden text-2xl text-texto lg:block">
        Aparência da página
      </h1>
      <p className="mt-2 hidden max-w-prose text-sm leading-relaxed text-suave lg:block">
        Cada toque aparece na hora na prévia. Quando gostar, toque em Salvar.
      </p>


      <Aviso salvo={params.salvo === "1"} erro={params.erro} />

      <form action={salvarVisual} className="flex flex-col gap-4 lg:mt-6 lg:gap-8">
        <Passos
          titulos={["Tema", "Topo", "Fonte", "Botões", "Cores"]}
          sair="/painel"
          final={
            <button
                type="submit"
                name="acao"
                value="padrao"
                formNoValidate
                className="inline-flex min-h-11 items-center text-sm font-medium text-suave underline underline-offset-4"
              >
                Voltar ao visual do tema
              </button>
          }
        >
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only lg:not-sr-only lg:text-lg lg:font-semibold lg:tracking-tight lg:text-texto">
            Tema pronto
          </legend>
          <p className="text-sm text-suave">
            Cores já combinadas, em um toque.
          </p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {TEMAS.map((t) => {
              const cores = BASE_DO_TEMA[t.valor];
              return (
                <label
                  key={t.valor}
                  className="flex min-h-14 cursor-pointer gap-2.5 rounded-2xl border border-borda bg-superficie p-3 has-checked:border-destaque sm:gap-3 sm:p-4"
                >
                  <input
                    type="radio"
                    name="tema"
                    value={t.valor}
                    defaultChecked={negocio.tema === t.valor}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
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
                    {/* No celular a prévia mostra o efeito; a frase fica para o leitor de tela. */}
                    <span className="sr-only sm:not-sr-only sm:mt-0.5 sm:block sm:text-sm sm:leading-snug sm:text-suave">
                      {t.descricao}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only lg:not-sr-only lg:text-lg lg:font-semibold lg:tracking-tight lg:text-texto">
            Formato do topo
          </legend>
          <p className="text-sm text-suave">
            Com foto redonda ou em arco, o topo mostra a sua logo.
          </p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {TOPOS.map((t) => (
              <label
                key={t.valor}
                className="flex min-h-14 cursor-pointer gap-2.5 rounded-2xl border border-borda bg-superficie p-3 has-checked:border-destaque sm:gap-3 sm:p-4"
              >
                <input
                  type="radio"
                  name="topo"
                  value={t.valor}
                  defaultChecked={visual.topo === t.valor}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--c-destaque)]"
                />
                <span>
                  <span className="block leading-snug font-medium text-texto">{t.nome}</span>
                  <span className="sr-only sm:not-sr-only sm:mt-0.5 sm:block sm:text-sm sm:leading-snug sm:text-suave">
                    {t.descricao}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only lg:not-sr-only lg:text-lg lg:font-semibold lg:tracking-tight lg:text-texto">
            Fonte
          </legend>
          <p className="text-sm text-suave">
            Cada opção aparece escrita com o seu nome. São {LISTA_GRATIS.length}{" "}
            para todo mundo e mais {LISTA_PAGAS.length} no plano pago.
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
          <SeletorDeFonte
            opcoes={[...LISTA_GRATIS, ...LISTA_PAGAS].map((c) => ({
              chave: c.chave,
              nome: c.nome,
              descricao: c.descricao,
              gratis: c.gratis,
              classe: c.classe,
            }))}
            atual={atual}
            nomeDoNegocio={negocio.nome}
            podePagas={pode}
          />
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only lg:not-sr-only lg:text-lg lg:font-semibold lg:tracking-tight lg:text-texto">
            Botões
          </legend>
          <div className="flex flex-wrap gap-2">
            {BOTOES.map((b) => (
              <label
                key={b.valor}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-borda bg-superficie px-4 has-checked:border-destaque"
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

        <fieldset disabled={!podeVisual} className="flex flex-col gap-3">
          <legend className="sr-only lg:not-sr-only lg:text-lg lg:font-semibold lg:tracking-tight lg:text-texto">
            Cores
          </legend>
          <p className="text-sm text-suave">
            Toque na amostra para escolher. Cor apagada sobre o cartão volta
            para a do tema. A cor do botão fica em Links e botões.
          </p>
          {!podeVisual ? (
            <p className="rounded-xl border border-borda bg-superficie px-4 py-3.5 text-sm leading-relaxed text-suave">
              <strong className="font-semibold text-texto">
                A cor da página segue o tema.
              </strong>{" "}
              Escolher cor por cor faz parte do plano pago, a partir de{" "}
              {preco(PLANOS.mensal.valorCentavos)} por mês.{" "}
              <Link
                href="/painel/plano"
                className="font-medium text-destaque underline-offset-4 hover:underline"
              >
                Ver os planos
              </Link>
              .
            </p>
          ) : null}
          <div className="mt-2">
            <EditorDeCores
              inicial={visual.cores}
              base={baseDoTema}
              desligado={!podeVisual}
            />
          </div>
        </fieldset>

        </Passos>

        <div className="hidden lg:block">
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
        </div>
      </form>

      </main>
    </TelaComPrevia>
  );
}
