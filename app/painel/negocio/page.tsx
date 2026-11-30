import { TelaComPrevia } from "@/componentes/painel/TelaComPrevia";
import { DOMINIO_PUBLICO } from "@/lib/marca";
import Link from "next/link";
import { salvarBasico } from "../acoes";
import { Aviso } from "@/componentes/painel/Aviso";
import {
  AreaTexto,
  BarraSalvar,
  Botao,
  Escolha,
  Grupo,
  GrupoRecolhivel,
  Texto,
} from "@/componentes/painel/Campos";
import { BlocoDoWhatsapp } from "@/componentes/painel/BlocoDoWhatsapp";
import { EnvioDeImagem } from "@/componentes/painel/EnvioDeImagem";
import { EscolhaDoEndereco } from "@/componentes/painel/EscolhaDoEndereco";
import { receitaDe } from "@/lib/categorias";
import { doDono } from "@/lib/dados";
import { configurado } from "@/lib/supabase/config";

import { exigirLogin } from "@/app/painel/vitrine";

export const dynamic = "force-dynamic";

const FUSOS = [
  { valor: "America/Sao_Paulo", rotulo: "Brasília (a maior parte do país)" },
  { valor: "America/Manaus", rotulo: "Manaus (AM, RR, RO, MT oeste)" },
  { valor: "America/Cuiaba", rotulo: "Cuiabá (MT)" },
  { valor: "America/Campo_Grande", rotulo: "Campo Grande (MS)" },
  { valor: "America/Rio_Branco", rotulo: "Rio Branco (AC)" },
  { valor: "America/Noronha", rotulo: "Fernando de Noronha" },
];

export default async function Informacoes({
  searchParams,
}: {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}) {
  exigirLogin();
  const [negocio, params] = await Promise.all([doDono(), searchParams]);

  /*
   * Qual das duas respostas do endereço já vem marcada.
   *
   * Quem manda é a receita do ramo, e não esta tela. `lib/categorias.ts` marca
   * cada categoria com `endereco: "esperado" | "opcional"`, e o comentário do
   * campo lá diz o porquê: quem produz em casa e quem atende online raramente
   * quer o endereço público, e perguntar como se fosse obrigatório faz a pessoa
   * travar no cadastro.
   *
   * Três coisas puxam para "sim", nesta ordem de força: endereço já gravado,
   * ramo com ponto na rua, e a recusa do servidor num campo daqui de dentro,
   * porque esconder o campo esconderia justamente o que precisa de conserto.
   */
  const receita = receitaDe(negocio.categoria);
  const erroDeEndereco =
    params.erro === "cep" ||
    params.erro === "estado" ||
    (params.erro ?? "").startsWith("mapa_");
  const temEndereco = [
    negocio.endereco,
    negocio.cidade,
    negocio.estado,
    negocio.cep,
    negocio.mapsUrl,
  ].some((p) => p !== null && p !== "");
  const enderecoNaPagina =
    temEndereco || receita.endereco === "esperado" || erroDeEndereco
      ? "sim"
      : "nao";

  /*
   * A chave do bloco de endereço, montada com o que está gravado.
   *
   * Campo de digitar aqui é não controlado, com `defaultValue`, e o Salvar
   * volta por navegação de cliente: o React reaproveita o mesmo input e o valor
   * que está dentro dele fica onde estava. Sempre foi assim e nunca apareceu,
   * porque o que volta do servidor costuma ser o que a pessoa acabou de digitar.
   *
   * A escolha "prefiro deixar de fora" quebra esse empate: ela apaga o endereço
   * no banco, e o campo escondido continuaria mostrando a rua antiga para quem
   * voltasse para "sim" na mesma visita. Com a chave mudando junto com o valor
   * gravado, o bloco nasce de novo e os campos leem o que o servidor devolveu.
   */
  const chaveDoEndereco = [
    negocio.endereco,
    negocio.cidade,
    negocio.estado,
    negocio.cep,
    negocio.mapsUrl,
  ].join("|");

  // A chave da prévia muda quando muda o que a página mostra, e é o que faz
  // o iframe recarregar depois de um Salvar.
  const chavePrevia = [
    negocio.nome,
    negocio.frase,
    negocio.slug,
    negocio.whatsapp,
    negocio.logo?.url,
    negocio.capa?.url,
    negocio.itens.length,
  ].join("|");

  return (
    <TelaComPrevia chave={chavePrevia}>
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
        Informações do negócio
      </h1>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-suave">
        As partes aparecem na ordem em que estão na sua página. Catálogo,
        horários e aparência têm tela própria, no menu do painel.
      </p>
      <nav aria-label="Nesta tela" className="mt-4 flex flex-wrap gap-2">
        {[
          ["#imagens", "Imagens"],
          ["#nome", "Nome e frase"],
          ["#whatsapp", "WhatsApp"],
          ["#endereco", "Endereço"],
          ["#link", "Link e fuso"],
        ].map(([href, rotulo]) => (
          <a
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center rounded-full border border-borda bg-superficie px-4 text-sm font-medium text-texto"
          >
            {rotulo}
          </a>
        ))}
      </nav>

      {/*
        Só a recusa sai no alto, e é o lugar dela: ela vale para a tela toda e
        precisa ser lida antes de qualquer campo. A confirmação desceu para
        dentro da `BarraSalvar`, junto do botão que a produziu. Ver o comentário
        do `recado` em componentes/painel/Campos.tsx.
      */}
      <Aviso erro={params.erro} />

      {/*
        As imagens ficam fora do formulário de texto, e é uma decisão de
        gravação: cada arquivo sobe pelo navegador e vira coluna na hora em que
        chega, então esperar o Salvar do rodapé só criaria um segundo momento
        para a mesma coisa acontecer. O formulário de texto continua inteiro
        logo abaixo.

        A logo é um selo e a capa é uma faixa, então no monitor a coluna da
        esquerda é estreita e a da direita fica com o resto. No celular as duas
        empilham, na ordem em que aparecem na página.
      */}
      <section
        id="imagens"
        aria-labelledby="titulo-imagens"
        className="mt-6 flex scroll-mt-32 flex-col gap-4 lg:grid lg:grid-cols-[19rem_1fr] lg:items-start"
      >
        <h2
          id="titulo-imagens"
          className="text-lg font-semibold tracking-tight text-texto lg:col-span-2"
        >
          Imagens da página
        </h2>

        <EnvioDeImagem
          pasta="logo"
          atual={negocio.logo?.url ?? null}
          nome={negocio.nome}
          ligado={configurado}
        />
        <EnvioDeImagem
          pasta="capa"
          atual={negocio.capa?.url ?? null}
          foco={negocio.capa?.foco ?? null}
          nome={negocio.nome}
          ligado={configurado}
        />
      </section>

      <form action={salvarBasico} className="mt-8 flex flex-col gap-10">
        <Grupo titulo="Nome e frase">
          <Texto
            id="nome"
            rotulo="Nome do negócio"
            autoCapitalize="words"
            valor={negocio.nome}
            required
            maxLength={80}
            autoComplete="organization"
          />
          <AreaTexto
            id="frase"
            rotulo="Uma frase curta"
            autoCapitalize="sentences"
            dica="Aparece abaixo do nome. Em branco, a linha some da página."
            valor={negocio.frase}
            maxLength={160}
          />
        </Grupo>

        {/*
          O WhatsApp vem logo depois do nome, na ordem em que a página mostra:
          quem chega lê quem você é e já pode chamar. O campo do número e as
          duas prévias do botão saíram juntos para um componente só, porque
          enquanto as prévias liam o número gravado, digitar não mexia no
          desenho.
        */}
        <Grupo titulo="WhatsApp">
          <BlocoDoWhatsapp negocio={negocio} />
        </Grupo>

        <EscolhaDoEndereco key={chaveDoEndereco} inicial={enderecoNaPagina}>
          {/* A rua é a linha mais comprida do grupo, então fica com a largura
              toda e deixa cidade, UF e CEP dividirem a linha de baixo. */}
          <div className="lg:col-span-2">
            <Texto
              id="endereco"
              rotulo="Rua, número e bairro"
              autoCapitalize="words"
              valor={negocio.endereco}
              maxLength={120}
              autoComplete="street-address"
            />
          </div>
          {/*
            Os três curtos dividem uma linha só, inclusive no celular.

            Cada um empilhado custava 120 pixels de rolagem para caber duas
            letras de UF, e a tela já é longa. Cidade fica com o que sobra, e UF
            e CEP têm largura escrita porque o conteúdo delas tem tamanho fixo.
          */}
          <div className="flex gap-2 lg:col-span-2">
            <div className="min-w-0 flex-1">
              <Texto
                id="cidade"
                rotulo="Cidade"
                autoComplete="address-level2"
                autoCapitalize="words"
                valor={negocio.cidade}
                maxLength={60}
              />
            </div>
            <div className="w-14 shrink-0">
              <Texto
                id="estado"
                rotulo="UF"
                autoComplete="address-level1"
                autoCapitalize="characters"
                valor={negocio.estado}
                maxLength={2}
                pattern="[A-Za-z]{2}"
              />
            </div>
            <div className="w-28 shrink-0">
              <Texto
                id="cep"
                rotulo="CEP"
                valor={negocio.cep}
                inputMode="numeric"
                maxLength={9}
                autoComplete="postal-code"
              />
            </div>
          </div>
          <Texto
            id="mapsUrl"
            rotulo="Link do Google Maps"
            dica="Procure onde você atende no Maps, toque em compartilhar e cole aqui."
            valor={negocio.mapsUrl}
            inputMode="url"
          />
        </EscolhaDoEndereco>

        {/*
          O link e o fuso ficam por último e recolhidos: quem já escolheu o
          endereço no cadastro raramente volta aqui, e o fuso só interessa a
          quem atende fora do horário de Brasília. Abre sozinho quando o servidor
          recusou o link, para a frase aparecer junto do campo.
        */}
        <div id="link" className="scroll-mt-32">
          <GrupoRecolhivel
            titulo="Link da página e fuso horário"
            resumo={`${DOMINIO_PUBLICO}/${negocio.slug}`}
            aberto={(params.erro ?? "").startsWith("slug_")}
          >
            <Texto
              id="slug"
              rotulo="O link da sua página"
              dica={`Hoje ele é ${DOMINIO_PUBLICO}/${negocio.slug}. Trocar aqui muda o endereço, e o antigo continua levando para cá.`}
              valor={negocio.slug}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              inputMode="url"
              maxLength={30}
            />
            <Escolha
              id="fuso"
              rotulo="Fuso horário"
              dica="Define a hora do selo de aberto e fechado, quando a página tem horários."
              valor={negocio.fuso}
              opcoes={FUSOS}
            />
          </GrupoRecolhivel>
        </div>

        <BarraSalvar
          recado={
            params.salvo === "1"
              ? "Alterações salvas. A sua página já mostra o que você escreveu aqui."
              : undefined
          }
        >
          <Botao type="submit">Salvar</Botao>
        </BarraSalvar>
      </form>
      </main>
    </TelaComPrevia>
  );
}
