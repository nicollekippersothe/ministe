import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { exigirLogin } from "@/app/painel/vitrine";
import { BotaoGoogle } from "@/componentes/cadastro/BotaoGoogle";
import { LinkDoCadastro } from "@/componentes/cadastro/LinkDoCadastro";
import { Moldura } from "@/componentes/cadastro/Moldura";
import { contaProvisoria, usuarioAtual } from "@/lib/supabase/servidor";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

/**
 * Uma porta só, e sem senha.
 *
 * Chega aqui quem vai publicar (a página está montada e falta pôr no ar) e
 * quem está voltando de outro aparelho. Nos dois casos o Google resolve, e por
 * isso a tela muda de texto conforme o motivo em vez de existir duas vezes.
 */
export default async function Entrar({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; motivo?: string }>;
}) {
  exigirLogin();
  const { erro, motivo } = await searchParams;
  const publicando = motivo === "publicar";

  /*
   * Quem já entrou vai direto para o painel.
   *
   * Esta tela oferece uma porta, e para quem já está dentro da casa a porta é
   * um beco: a pessoa clica em "Entrar com o Google", passa pela tela de contas
   * do Google e volta para o mesmo painel que ela já podia abrir. Acontece de
   * verdade por três caminhos: o link de "já tem uma página?" no cadastro, o
   * endereço guardado no navegador, e a volta pelo histórico depois de entrar.
   *
   * Conta provisória fica de fora de propósito: ela é justamente quem montou
   * uma página e ainda precisa entrar de verdade para publicar, que é o motivo
   * `publicar` desta mesma tela.
   */
  const [conta, provisoria] = await Promise.all([
    usuarioAtual(),
    contaProvisoria(),
  ]);
  if (conta !== null && !provisoria) redirect("/painel");

  return (
    <Moldura
      titulo={publicando ? "A última etapa" : "Entrar"}
      /*
       * Quem chega com um motivo veio do painel, e é para lá que a seta
       * devolve. Quem chega direto veio da tela inicial.
       */
      voltar={{ href: motivo ? "/painel" : "/" }}
      subtitulo={
        publicando
          ? "Sua página entra no ar agora. Ela continua sua, com o mesmo endereço."
          : "Sua página abre do jeito que você deixou."
      }
      rodape={
        <div className="flex flex-col items-stretch gap-2 text-center">
          <p className="text-[0.95rem] text-suave">Ainda não tem página?</p>
          <LinkDoCadastro className="inline-flex min-h-13 items-center justify-center rounded-full border border-borda bg-superficie px-6 text-[1.05rem] font-semibold text-texto hover:border-destaque" />
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <BotaoGoogle
          rotulo={publicando ? "Entrar e publicar" : "Entrar com o Google"}
        />

        {erro ? (
          <p
            role="alert"
            className="rounded-2xl border border-destaque/30 bg-destaque/8 px-4 py-3 text-sm leading-relaxed text-destaque"
          >
            O Google respondeu: {erro}. Tente de novo.
          </p>
        ) : null}

        <p className="text-center text-sm text-suave">
          Seu nome e seu e-mail deixam a página registrada com você.
        </p>

        <p className="text-center text-sm text-suave">
          <Link
            href="/entrar/ajuda"
            className="inline-flex min-h-11 items-center px-1 underline underline-offset-2"
          >
            Preciso de ajuda para entrar
          </Link>
        </p>
      </div>
    </Moldura>
  );
}
