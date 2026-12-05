"use client";

import { CLASSE_CAMPO } from "@/componentes/painel/Campos";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Passos } from "@/componentes/painel/Passos";
import { categoriaPorId } from "@/lib/categorias";
import { DOMINIO_PUBLICO } from "@/lib/marca";
import { CampoCategoria, OUTRO } from "./CampoCategoria";
import { CampoEndereco } from "./CampoEndereco";
import { BotaoPrincipal, Moldura } from "./Moldura";
import { Pergunta } from "./Pergunta";
import { PreviaViva } from "./PreviaViva";

/** O que o aparelho guarda enquanto a pessoa responde. */
type Guardado = {
  categoria: string;
  livre: string;
  nome: string;
  slug: string;
};

const CHAVE = "entrais:cadastro";

/**
 * Por quanto tempo um cadastro começado continua esperando.
 *
 * Sete dias porque o caso que ele atende é a pessoa que abre o cadastro no
 * intervalo do trabalho, fecha a aba, e volta no fim de semana. Passado o
 * prazo, a resposta velha atrapalha mais do que ajuda: ela reabre uma decisão
 * que a pessoa já esqueceu que tomou.
 */
const VALIDADE = 7 * 24 * 60 * 60 * 1000;

/** O que vai para o disco: as respostas e a hora em que elas foram salvas. */
type NoDisco = Partial<Guardado> & { em?: number };

function lerGuardado(): Guardado | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto === null) return null;
    const dados = JSON.parse(bruto) as NoDisco;
    if (typeof dados.em === "number" && Date.now() - dados.em > VALIDADE) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    const guardado: Guardado = {
      categoria: typeof dados.categoria === "string" ? dados.categoria : "",
      livre: typeof dados.livre === "string" ? dados.livre : "",
      nome: typeof dados.nome === "string" ? dados.nome : "",
      slug: typeof dados.slug === "string" ? dados.slug : "",
    };
    const vazio = Object.values(guardado).every((v) => v === "");
    return vazio ? null : guardado;
  } catch {
    // Aba anônima com armazenamento fechado, ou conteúdo estragado. Segue sem.
    return null;
  }
}

function guardar(dados: Guardado) {
  try {
    const vazio = Object.values(dados).every((v) => v === "");
    if (vazio) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, JSON.stringify({ ...dados, em: Date.now() }));
  } catch {
    // Guardar é conforto. O formulário funciona igual sem ele.
  }
}

function esquecer() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // idem
  }
}

/**
 * A tela de criar página, com a prévia ao lado no computador.
 *
 * Segura o nome, o link e a categoria em estado só para alimentar a prévia.
 * Os campos continuam sendo `input` de verdade, com `name` e valor próprios,
 * então **o formulário envia igual com o JavaScript desligado**: a prévia é
 * enfeite, e nunca muleta. O teste de fluxo confere isso com o JavaScript
 * desligado de propósito.
 *
 * Vive num componente de cliente porque a prévia e os campos precisam do mesmo
 * estado, e o `lado` da Moldura é irmão do formulário, não filho.
 *
 * Os três `*Inicial` são o que a pessoa já tinha respondido quando o servidor
 * recusou o envio. Antes voltava só o nome, então quem errasse o link
 * perdia junto o ramo que tinha achado no meio de trinta e cinco, e recomeçava.
 */
export function FormularioCriar({
  acao,
  nomeInicial,
  slugInicial,
  categoriaInicial,
  livreInicial,
  erroNome,
  erroEndereco,
  erroGeral,
  jaEntrou = false,
}: {
  acao: (formData: FormData) => void | Promise<void>;
  nomeInicial: string;
  slugInicial: string;
  categoriaInicial: string;
  livreInicial: string;
  erroNome: string | null;
  erroEndereco: string | null;
  erroGeral: ReactNode;
  /**
   * Se quem está preenchendo já entrou com o Google.
   *
   * Quem já entrou está a um clique do painel, e oferecer "já tem uma página?
   * entrar" para essa pessoa é mandar ela para a porta de onde ela já veio.
   * A porta continua inteira para todo mundo que chega deslogado, que é quem
   * ela existe para atender.
   */
  jaEntrou?: boolean;
}) {
  const [nome, setNome] = useState(nomeInicial);
  const [slug, setSlug] = useState("");
  const [escolha, setEscolha] = useState(categoriaInicial);
  const [livre, setLivre] = useState(livreInicial);
  /** A pergunta da vez no celular, para a prévia pequena acompanhar. */
  const [passo, setPasso] = useState(0);

  /*
   * Se o link foi escrito à mão, e é por isso que ele vale a pena ser guardado.
   *
   * O link derivado é função do nome: guardá-lo seria guardar a mesma resposta
   * duas vezes, e voltar sete dias depois com ele no disco travaria a
   * derivação (`CampoEndereco` trata valor de entrada como escolha anterior).
   * Então o disco leva só o link que a pessoa escolheu, e o derivado renasce
   * do nome guardado, ao vivo, como nasceu da primeira vez.
   */
  const [slugProprio, setSlugProprio] = useState(slugInicial !== "");

  /*
   * As respostas ficam guardadas na aba enquanto a pessoa preenche, e é isso
   * que faz a seta de voltar ser segura.
   *
   * Quem sai daqui e volta pelo histórico do navegador chega numa página nova,
   * montada no servidor: o estado de React que segurava o ramo, o nome e o
   * link morreu na saída, e voltar para um formulário em branco é pior do
   * que ficar sem voltar.
   *
   * A barra de endereço do navegador seria o lugar bonito para guardar, e foi
   * a primeira tentativa. Ela morreu medida: `window.history.replaceState`
   * troca a barra, e o Next guarda a busca que ele renderizou dentro do próprio
   * `history.state` (`renderedSearch`). No `popstate` ele restaura a dele, e a
   * pessoa volta para `/criar` em branco, com as respostas que estavam na barra
   * jogadas fora. Chamar `router.replace` a cada pausa arruma isso e cobra uma
   * ida ao servidor por pausa de digitação, com leitura de banco junto.
   *
   * Então o lugar é o armazenamento do aparelho. Era `sessionStorage`, que vive
   * o tempo da aba, e isso deixava de fora justamente o caso mais comum de
   * abandono: a pessoa que fecha a aba no meio da lista de trinta e cinco ramos
   * e volta no dia seguinte. Com `localStorage` e uma validade de sete dias, os
   * quatro caminhos de volta ficam cobertos: a seta, o botão do navegador, a
   * recarga e a aba nova. O que o servidor mandou tem preferência: quando um
   * envio volta recusado, quem manda é a resposta dele.
   *
   * O que voltou aparece escrito na tela, com uma saída ao lado. Devolver as
   * respostas em silêncio faz a pessoa achar que digitou e esqueceu, e quem
   * mudou de ideia sobre o ramo fica limpando campo por campo.
   */
  const [restaurado, setRestaurado] = useState<Guardado | null>(null);
  const primeira = useRef(true);

  /*
   * Depois de uma recusa do servidor, a tela volta ao topo, e o aviso mora
   * embaixo do campo que errou: a mais de mil pixels do topo, fora da tela em
   * qualquer celular. A pessoa tocava em "Criar página", a página recarregava
   * igual e nada parecia ter acontecido. Aqui o navegador leva o campo com
   * problema (ou o aviso geral) para o meio da tela, com o aviso à vista, e
   * põe o foco nele. O `autoFocus` sozinho não basta: o Safari do iPhone
   * costuma ignorá-lo ao abrir a página, e ele nunca rolava até o campo.
   */
  useEffect(() => {
    const alvo = erroGeral
      ? document.getElementById("aviso-cadastro")
      : erroNome
        ? document.querySelector<HTMLElement>("input[name=nome]")
        : erroEndereco
          ? document.querySelector<HTMLElement>("input[name=slug]")
          : null;
    if (!alvo) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    alvo.scrollIntoView({ block: "center", behavior: reduzido ? "auto" : "smooth" });
    alvo.focus({ preventScroll: true });
    // Só na primeira pintura, que é quando a tela volta de uma recusa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * A barra de baixo é grudada e cobre o pé da tela. `scroll-padding` é o que o
   * navegador usa ao levar um campo em foco para a tela: com a folga da altura
   * da barra (botão, linha de "já tem uma página" e esmaecido), o campo sobe
   * para ficar inteiro à vista, e não com a metade de baixo atrás dela.
   *
   * É uma proteção para o Safari do iPhone, que rola só até o campo aparecer.
   * No Chromium o foco já leva o campo para longe da barra, então ali não dá
   * para ver diferença, e eu não consegui testar no WebKit. Sai junto com a
   * tela, para não vazar para as outras rotas.
   */
  useEffect(() => {
    const raiz = document.documentElement;
    const antes = raiz.style.scrollPaddingBottom;
    raiz.style.scrollPaddingBottom = "10rem";
    return () => {
      raiz.style.scrollPaddingBottom = antes;
    };
  }, []);

  useEffect(() => {
    if (categoriaInicial !== "" || nomeInicial !== "" || slugInicial !== "") {
      return;
    }
    /*
     * A tela pode receber resposta antes de o React assumir: o HTML já sai
     * pronto do servidor, e quem digita rápido (ou um teste de navegador)
     * escreve no campo enquanto o JavaScript ainda carrega. Devolver o que
     * estava guardado por cima disso apagaria o que a pessoa acabou de
     * escrever, então a leitura é do DOM, e não do estado.
     */
    const campo = (seletor: string) =>
      (document.querySelector(seletor) as HTMLInputElement | null)?.value ?? "";
    const jaRespondido =
      campo('input[name="nome"]') !== "" ||
      campo('input[name="slug"]') !== "" ||
      campo('input[name="categoria_livre"]') !== "";
    if (jaRespondido) return;

    const guardado = lerGuardado();
    if (guardado === null) return;
    setRestaurado(guardado);
    setNome(guardado.nome);
    setEscolha(guardado.categoria);
    setLivre(guardado.livre);
    // Só na montagem: daí em diante quem escreve é a pessoa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const espera = setTimeout(
      () =>
        guardar({
          categoria: escolha,
          livre,
          nome,
          slug: slugProprio ? slug : "",
        }),
      300,
    );
    return () => clearTimeout(espera);
  }, [escolha, livre, nome, slug, slugProprio]);

  /*
   * A prévia lê a receita, e "outro" não tem receita: ali ela mostra a padrão.
   * Mas a frase embaixo dela precisa saber que a pessoa já respondeu, senão
   * quem escolhe "Outro" fica olhando "escolha o seu ramo" para sempre.
   */
  const categoria = escolha === "" || escolha === OUTRO ? null : escolha;

  /*
   * O primeiro campo muda de nome conforme o ramo, e é a única pergunta do
   * cadastro que faz isso.
   *
   * Psicóloga, advogado, personal e fotógrafo assinam com o próprio nome.
   * "Nome do negócio" pede a eles uma coisa que não existe, e o autocomplete
   * de organização faz o navegador oferecer empresa para quem é pessoa.
   * Restaurante e salão são o contrário.
   *
   * Antes de a categoria ser escolhida o rótulo é neutro, porque chutar entre
   * os dois é pior do que perguntar direito: "o nome que vai na página" é
   * verdade nos dois casos, e é o que a prévia ao lado está mostrando.
   */
  const receita = categoriaPorId(categoria);
  const nomeDe = receita?.nomeDe ?? "qualquer";
  const rotuloDoNome =
    nomeDe === "pessoa"
      ? "Qual é o seu nome?"
      : nomeDe === "lugar"
        ? "Qual é o nome do negócio?"
        : "Que nome vai na página?";
  /*
   * O exemplo acompanha o rótulo. No rótulo neutro ele puxa para pessoa, que é
   * quem está no centro do produto, e casa com o "camila-reis" do link
   * logo abaixo: os dois juntos mostram como um vira o outro.
   */
  const exemploDoNome =
    nomeDe === "lugar" ? "Aurora Massas" : "Camila Reis";

  const ramoGuardado =
    (restaurado?.categoria ?? "") !== "" || (restaurado?.livre ?? "") !== "";
  const enderecoGuardado = (restaurado?.slug ?? "") !== "";

  /*
   * Largar o que voltou e recomeçar do zero.
   *
   * Zerar `restaurado` faz as duas chaves lá embaixo virarem, e os dois campos
   * que guardam estado por dentro remontam vazios. É o mesmo mecanismo que
   * traz a resposta guardada, rodando ao contrário, em vez de um segundo
   * caminho de limpeza para manter em pé.
   */
  function recomecar() {
    esquecer();
    setRestaurado(null);
    setNome("");
    setSlug("");
    setSlugProprio(false);
    setEscolha("");
    setLivre("");
  }

  return (
    <Moldura
      titulo="Sua página começa pelo nome"
      tituloSoNoComputador
      voltar={{ href: "/" }}
      entrar={!jaEntrou}
      lado={
        <PreviaViva
          nome={nome}
          slug={slug}
          categoria={categoria}
          escolhido={escolha !== ""}
        />
      }
    >
      {/* Enviou, a resposta guardada perdeu a função: a página passa a existir. */}
      <form action={acao} onSubmit={esquecer} className="flex flex-col gap-5 lg:gap-9">
        {erroGeral ? (
          <div
            id="aviso-cadastro"
            role="alert"
            tabIndex={-1}
            className="rounded-2xl border border-destaque/30 bg-destaque/8 px-4 py-3 text-sm leading-relaxed text-destaque"
          >
            {erroGeral}
          </div>
        ) : null}

        {/*
          O que sobrou da vez passada, dito em voz alta e com a saída ao lado.
        */}
        {restaurado ? (
          <p className="-mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-suave">
            Suas respostas de antes continuam aqui.
            <button
              type="button"
              onClick={recomecar}
              className="inline-flex min-h-11 items-center px-1 font-medium text-destaque underline underline-offset-4"
            >
              Começar de novo
            </button>
          </p>
        ) : null}

        {/*
          A prévia pequena do celular, ao lado da pergunta da vez.

          No computador a página nasce na parede da direita. No celular ela
          sumia, e quem respondia não via o efeito de nada: o nome entrava num
          campo e ficava lá. Aqui ela volta em miniatura, a mesma peça com os
          mesmos dados, cortada no alto, que é onde o nome e o link aparecem.
          É enfeite para quem enxerga (o campo já diz tudo ao leitor de tela),
          e some sem JavaScript, onde ela ficaria parada.
        */}
        <div data-passos aria-hidden className="flex items-center gap-4 lg:hidden">
          <div className="relative h-[176px] w-[134px] shrink-0 overflow-hidden">
            <div className="absolute top-0 left-0 origin-top-left scale-[0.42]">
              <PreviaViva
                nome={nome}
                slug={slug}
                categoria={categoria}
                escolhido={escolha !== ""}
              />
            </div>
            {/* A página segue abaixo do corte, e o esmaecido diz isso. */}
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-fundo to-transparent" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-suave tabular-nums">Passo {passo + 1} de 2</p>
            <p className="mt-1 text-[1.05rem] leading-snug font-semibold text-texto">
              A sua página agora
            </p>
            <p className="mt-1 text-sm leading-relaxed break-words text-suave">
              {passo === 0
                ? nome.trim() === ""
                  ? "Escreva o nome e ele aparece aqui."
                  : `Fica em ${DOMINIO_PUBLICO}/${slug || "..."}`
                : escolha !== ""
                  ? "As seções do seu ramo já estão no lugar."
                  : "Escolha o ramo e ela se monta aqui."}
            </p>
          </div>
        </div>

        {/*
          No celular, uma pergunta por tela: o nome com o link, e depois o ramo.
          No computador as duas ficam juntas, como sempre. É o mesmo componente
          da aparência do painel, e o formulário continua um só, então o botão
          de criar leva as duas respostas.
        */}
        <Passos
          titulos={["Nome", "O que você faz"]}
          enviar="Criar página"
          atalho={false}
          margem="-mx-6 px-6"
          aoMudar={setPasso}
          final={
            <p className="pt-1 text-center text-sm text-suave">
              É grátis, e a página fica em rascunho até você publicar.
            </p>
          }
          rodape={
            jaEntrou ? null : (
              <p className="text-center text-[0.95rem] text-suave">
                Já tem uma página?{" "}
                <Link
                  href="/entrar"
                  className="inline-flex min-h-11 items-center px-1 font-medium text-destaque underline underline-offset-4"
                >
                  Entrar
                </Link>
              </p>
            )
          }
        >
          {/*
            O nome e o link vêm primeiro, e a ordem segue o caminho de quem chega.

            Quem vem da tela inicial já escreveu o nome lá, e ele chega aqui
            preenchido: a primeira pergunta é uma conferência de um segundo, e a
            lista de trinta e cinco ramos, que ocupa a tela inteira, fica para
            depois. Com o ramo na frente, o nome e o link nasciam abaixo da dobra
            em 1440 por 900, e a pessoa olhava para uma lista sem ver que o resto
            do cadastro era curto.

            O rótulo do nome é neutro até o ramo ser escolhido, e se ajusta quando
            ele chega ("Qual é o seu nome?" para quem assina com o próprio nome).
          */}

          <div>
            <label htmlFor="nome">
              <Pergunta numero={1}>{rotuloDoNome}</Pergunta>
            </label>
            <input
              id="nome"
              name="nome"
              required
              maxLength={80}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete={nomeDe === "pessoa" ? "name" : nomeDe === "lugar" ? "organization" : undefined}
              /* Nome próprio e nome de negócio começam cada palavra com
                 maiúscula: o teclado do celular já entrega "Camila Reis" em vez
                 de "camila reis". É o "reduza o erro na entrada" do HIG. */
              autoCapitalize="words"
              placeholder={exemploDoNome}
              aria-invalid={erroNome !== null}
              aria-describedby={erroNome ? "nome-erro" : undefined}
              // Mesma ideia da linha do link: a recusa põe o cursor no campo dela.
              autoFocus={erroNome !== null}
              /* scroll-mb deixa a barra do botão fora do caminho quando o
                 navegador traz o campo focado para a tela. A conta é a altura da
                 barra, que passou de 88 para 134px quando a porta de entrar
                 entrou nela: com os 96px de antes, o campo focado nascia
                 debaixo do botão. */
              className={`${CLASSE_CAMPO} mt-4 scroll-mb-40 focus:outline-none ${
                erroNome
                  ? "border-destaque"
                  : "border-contorno focus:border-destaque"
              }`}
            />
            {erroNome ? (
              <p id="nome-erro" role="alert" className="mt-2.5 text-sm text-destaque">
                {erroNome}
              </p>
            ) : null}

            <CampoEndereco
              key={enderecoGuardado ? "endereco-guardado" : "endereco-novo"}
              inicial={restaurado?.slug ?? slugInicial}
              derivarDe={nome}
              recusa={erroEndereco}
              aoMudar={(valor, proprio) => {
                setSlug(valor);
                setSlugProprio(proprio);
              }}
            />
          </div>

          {/* O ramo fecha o cadastro, e a prévia ao lado monta a página quando ele chega. */}
          <CampoCategoria
            key={ramoGuardado ? "ramo-guardado" : "ramo-novo"}
            inicial={restaurado?.categoria ?? categoriaInicial}
            livreInicial={restaurado?.livre ?? livreInicial}
            aoMudar={setEscolha}
            aoMudarLivre={setLivre}
          />

        </Passos>

        {/*
          As duas dúvidas que aparecem com o dedo em cima do botão, respondidas
          onde elas aparecem, e não numa seção de preços a três telas daqui:
          quanto custa começar, e o que acontece com a página no segundo
          seguinte.
        */}
        <p data-sem-script className="hidden text-center text-sm text-suave lg:block">
          É grátis, e a página fica em rascunho até você publicar.
        </p>

        {/*
          A barra de baixo, grudada, e agora no computador também.

          No celular o botão ficava a 1260px do topo, quase duas telas abaixo da
          dobra: a pessoa terminava de responder e tinha que ir procurar o
          botão. O comentário antigo dizia que no computador a tela inteira cabe
          de uma vez, e isso deixou de ser verdade quando o ramo virou a
          primeira pergunta: em 1440 por 900 a coluna mede 1339px de altura, e o
          botão nascia a 1171px, 271px abaixo da dobra. Grudada nos dois
          tamanhos, a barra solta sozinha quando o formulário acaba.

          E é ela que carrega a porta de quem já tem página. Antes essa linha
          morava no rodapé da Moldura, a 1255px do topo no computador: quem já
          tinha conta e caía aqui precisava rolar a tela inteira para achar a
          entrada. Na barra, ela está à vista o tempo todo, do lado do botão,
          que é onde o Beacons põe a dele.

          O esmaecido em cima da barra é o que faz o texto que passa por baixo
          sumir aos poucos. Com a borda sozinha, a linha de texto ficava
          cortada ao meio na altura da barra e parecia defeito.
        */}
        {/* No celular quem envia é a barra dos passos; esta volta sem JavaScript. */}
        <div data-sem-script className="sticky bottom-0 z-20 -mx-6 hidden lg:block">
          <div
            aria-hidden
            className="pointer-events-none h-6 bg-gradient-to-t from-fundo to-transparent"
          />
          <div className="bg-fundo px-6 pb-3">
            <BotaoPrincipal type="submit">Criar página</BotaoPrincipal>

            {jaEntrou ? null : (
              <p className="mt-0.5 text-center text-[0.95rem] text-suave">
                Já tem uma página?{" "}
                <Link
                  href="/entrar"
                  className="inline-flex min-h-11 items-center px-1 font-medium text-destaque underline underline-offset-4"
                >
                  Entrar
                </Link>
              </p>
            )}
          </div>
        </div>
      </form>
    </Moldura>
  );
}
