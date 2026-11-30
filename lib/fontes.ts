import {
  Abril_Fatface,
  Alfa_Slab_One,
  Bebas_Neue,
  Bitter,
  Bricolage_Grotesque,
  Caveat,
  Cinzel,
  Cormorant_Garamond,
  DM_Serif_Display,
  Dancing_Script,
  Fraunces,
  Fredoka,
  Gloock,
  Instrument_Serif,
  Inter,
  Inter_Tight,
  Josefin_Sans,
  Lexend,
  Libre_Baskerville,
  Lora,
  Manrope,
  Montserrat,
  Nunito,
  Oswald,
  Outfit,
  Pacifico,
  Playfair_Display,
  Poppins,
  Prata,
  Quicksand,
  Raleway,
  Roboto_Slab,
  Sora,
  Space_Grotesk,
  Syne,
  Young_Serif,
} from "next/font/google";

/**
 * Combinações de fonte da página pública.
 *
 * O dono escolhe uma no painel. Só a escolhida é baixada pelo visitante: o
 * navegador busca só o arquivo da letra que o CSS aplica, e as outras ficam
 * declaradas mas paradas.
 *
 * São 35 letras. As cinco primeiras (`gratis`) valem para todo mundo, e as
 * outras trinta são do plano pago. O painel e a tela inicial não usam nada
 * disto: eles usam a fonte do próprio aparelho.
 *
 * Nenhuma fonte é pré-carregada (`preload: false`). O Next pré-carrega toda
 * fonte declarada num módulo que a rota alcança, e isso fazia o painel e a
 * página pública baixarem letras que não usam. Sem pré-carregamento o texto
 * aparece na fonte do aparelho e troca quando a da marca chega (`swap`).
 *
 * O carregador do Next só aceita objeto escrito na mão, sem espalhamento, por
 * isso cada letra é uma declaração própria.
 */
const corpo = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--f-corpo",
});

const f_moderno = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_editorial = Instrument_Serif({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_artesanal = Fraunces({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_marcante = Gloock({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_direto = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_lora = Lora({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_dmserif = DM_Serif_Display({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_baskerville = Libre_Baskerville({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_fatface = Abril_Fatface({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_bebas = Bebas_Neue({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_oswald = Oswald({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_poppins = Poppins({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_raleway = Raleway({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_quicksand = Quicksand({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_grotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_syne = Syne({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_sora = Sora({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_lexend = Lexend({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_josefin = Josefin_Sans({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_pacifico = Pacifico({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_dancing = Dancing_Script({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_fredoka = Fredoka({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_bitter = Bitter({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_robotoslab = Roboto_Slab({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_cinzel = Cinzel({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "700",
  variable: "--f-titulo",
});

const f_alfaslab = Alfa_Slab_One({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_youngserif = Young_Serif({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

const f_prata = Prata({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--f-titulo",
});

export type ChaveFonte =
  | "moderno"
  | "editorial"
  | "artesanal"
  | "marcante"
  | "direto"
  | "playfair"
  | "lora"
  | "cormorant"
  | "dmserif"
  | "baskerville"
  | "fatface"
  | "bebas"
  | "oswald"
  | "montserrat"
  | "poppins"
  | "raleway"
  | "quicksand"
  | "nunito"
  | "grotesk"
  | "syne"
  | "manrope"
  | "outfit"
  | "sora"
  | "lexend"
  | "josefin"
  | "caveat"
  | "pacifico"
  | "dancing"
  | "fredoka"
  | "bitter"
  | "robotoslab"
  | "cinzel"
  | "alfaslab"
  | "youngserif"
  | "prata";

export type Combinacao = {
  chave: ChaveFonte;
  nome: string;
  descricao: string;
  /** Peso do título que a letra tem de verdade: 400 ou 700. */
  peso: 400 | 700;
  /** Entra no plano gratuito. */
  gratis: boolean;
  /** Aplicado na raiz da página pública. */
  classe: string;
};

export const COMBINACOES: Record<ChaveFonte, Combinacao> = {
  moderno: {
    chave: "moderno",
    nome: "Moderno",
    descricao: "Linhas retas, com personalidade. Boa para barbearia, petshop e personal.",
    peso: 700,
    gratis: true,
    classe: `${f_moderno.variable} ${corpo.variable}`,
  },
  editorial: {
    chave: "editorial",
    nome: "Editorial",
    descricao: "Serifada fina e elegante. Boa para psicóloga, salão e estúdio.",
    peso: 400,
    gratis: true,
    classe: `${f_editorial.variable} ${corpo.variable}`,
  },
  artesanal: {
    chave: "artesanal",
    nome: "Artesanal",
    descricao: "Serifada encorpada e acolhedora. Boa para padaria e comida caseira.",
    peso: 700,
    gratis: true,
    classe: `${f_artesanal.variable} ${corpo.variable}`,
  },
  marcante: {
    chave: "marcante",
    nome: "Marcante",
    descricao: "Serifada de contraste alto, chama atenção. Boa para tatuagem e moda.",
    peso: 400,
    gratis: true,
    classe: `${f_marcante.variable} ${corpo.variable}`,
  },
  direto: {
    chave: "direto",
    nome: "Direto",
    descricao: "Linhas retas, limpa e neutra. Boa para advogada, clínica e oficina.",
    peso: 700,
    gratis: true,
    classe: `${f_direto.variable} ${corpo.variable}`,
  },
  playfair: {
    chave: "playfair",
    nome: "Playfair",
    descricao: "Serifada clássica de contraste alto. Boa para advocacia e consultoria.",
    peso: 700,
    gratis: false,
    classe: `${f_playfair.variable} ${corpo.variable}`,
  },
  lora: {
    chave: "lora",
    nome: "Lora",
    descricao: "Serifada calorosa, de leitura suave. Boa para terapia e escrita.",
    peso: 700,
    gratis: false,
    classe: `${f_lora.variable} ${corpo.variable}`,
  },
  cormorant: {
    chave: "cormorant",
    nome: "Cormorant",
    descricao: "Serifada delicada, de ar antigo. Boa para casamento e joalheria.",
    peso: 700,
    gratis: false,
    classe: `${f_cormorant.variable} ${corpo.variable}`,
  },
  dmserif: {
    chave: "dmserif",
    nome: "DM Serif",
    descricao: "Serifada de título, redonda e firme. Boa para gastronomia.",
    peso: 400,
    gratis: false,
    classe: `${f_dmserif.variable} ${corpo.variable}`,
  },
  baskerville: {
    chave: "baskerville",
    nome: "Baskerville",
    descricao: "Serifada tradicional e sóbria. Boa para contabilidade e direito.",
    peso: 700,
    gratis: false,
    classe: `${f_baskerville.variable} ${corpo.variable}`,
  },
  fatface: {
    chave: "fatface",
    nome: "Fatface",
    descricao: "Serifada gorda, de cartaz. Boa para moda e eventos.",
    peso: 400,
    gratis: false,
    classe: `${f_fatface.variable} ${corpo.variable}`,
  },
  bebas: {
    chave: "bebas",
    nome: "Bebas",
    descricao: "Caixa alta condensada. Boa para academia e esporte.",
    peso: 400,
    gratis: false,
    classe: `${f_bebas.variable} ${corpo.variable}`,
  },
  oswald: {
    chave: "oswald",
    nome: "Oswald",
    descricao: "Condensada e forte. Boa para oficina e treino.",
    peso: 700,
    gratis: false,
    classe: `${f_oswald.variable} ${corpo.variable}`,
  },
  montserrat: {
    chave: "montserrat",
    nome: "Montserrat",
    descricao: "Geométrica e ampla. Boa para marca de serviço e tecnologia.",
    peso: 700,
    gratis: false,
    classe: `${f_montserrat.variable} ${corpo.variable}`,
  },
  poppins: {
    chave: "poppins",
    nome: "Poppins",
    descricao: "Geométrica e amigável. Boa para cursos e aulas.",
    peso: 700,
    gratis: false,
    classe: `${f_poppins.variable} ${corpo.variable}`,
  },
  raleway: {
    chave: "raleway",
    nome: "Raleway",
    descricao: "Elegante e leve. Boa para estética e bem-estar.",
    peso: 700,
    gratis: false,
    classe: `${f_raleway.variable} ${corpo.variable}`,
  },
  quicksand: {
    chave: "quicksand",
    nome: "Quicksand",
    descricao: "Arredondada e simpática. Boa para infantil e pet.",
    peso: 700,
    gratis: false,
    classe: `${f_quicksand.variable} ${corpo.variable}`,
  },
  nunito: {
    chave: "nunito",
    nome: "Nunito",
    descricao: "Arredondada e acolhedora. Boa para saúde e educação.",
    peso: 700,
    gratis: false,
    classe: `${f_nunito.variable} ${corpo.variable}`,
  },
  grotesk: {
    chave: "grotesk",
    nome: "Grotesk",
    descricao: "Técnica, com detalhes diferentes. Boa para design e tecnologia.",
    peso: 700,
    gratis: false,
    classe: `${f_grotesk.variable} ${corpo.variable}`,
  },
  syne: {
    chave: "syne",
    nome: "Syne",
    descricao: "Larga e ousada. Boa para fotografia e arte.",
    peso: 700,
    gratis: false,
    classe: `${f_syne.variable} ${corpo.variable}`,
  },
  manrope: {
    chave: "manrope",
    nome: "Manrope",
    descricao: "Moderna e equilibrada. Boa para consultoria e finanças.",
    peso: 700,
    gratis: false,
    classe: `${f_manrope.variable} ${corpo.variable}`,
  },
  outfit: {
    chave: "outfit",
    nome: "Outfit",
    descricao: "Geométrica e limpa. Boa para nutrição e treino.",
    peso: 700,
    gratis: false,
    classe: `${f_outfit.variable} ${corpo.variable}`,
  },
  sora: {
    chave: "sora",
    nome: "Sora",
    descricao: "Moderna, de traço aberto. Boa para tecnologia e mentoria.",
    peso: 700,
    gratis: false,
    classe: `${f_sora.variable} ${corpo.variable}`,
  },
  lexend: {
    chave: "lexend",
    nome: "Lexend",
    descricao: "Feita para leitura fácil. Boa para ensino e saúde.",
    peso: 700,
    gratis: false,
    classe: `${f_lexend.variable} ${corpo.variable}`,
  },
  josefin: {
    chave: "josefin",
    nome: "Josefin",
    descricao: "Elegante, de ar vintage. Boa para boutique e ateliê.",
    peso: 700,
    gratis: false,
    classe: `${f_josefin.variable} ${corpo.variable}`,
  },
  caveat: {
    chave: "caveat",
    nome: "Caveat",
    descricao: "Manuscrita, informal. Boa para artesanato e confeitaria.",
    peso: 700,
    gratis: false,
    classe: `${f_caveat.variable} ${corpo.variable}`,
  },
  pacifico: {
    chave: "pacifico",
    nome: "Pacifico",
    descricao: "Cursiva de pincel. Boa para doceria e lanchonete.",
    peso: 400,
    gratis: false,
    classe: `${f_pacifico.variable} ${corpo.variable}`,
  },
  dancing: {
    chave: "dancing",
    nome: "Dancing",
    descricao: "Cursiva fluida. Boa para festa, buffet e noivas.",
    peso: 700,
    gratis: false,
    classe: `${f_dancing.variable} ${corpo.variable}`,
  },
  fredoka: {
    chave: "fredoka",
    nome: "Fredoka",
    descricao: "Redonda e divertida. Boa para recreação e escola infantil.",
    peso: 700,
    gratis: false,
    classe: `${f_fredoka.variable} ${corpo.variable}`,
  },
  bitter: {
    chave: "bitter",
    nome: "Bitter",
    descricao: "Serifada de leitura confortável. Boa para livraria e escrita.",
    peso: 700,
    gratis: false,
    classe: `${f_bitter.variable} ${corpo.variable}`,
  },
  robotoslab: {
    chave: "robotoslab",
    nome: "Roboto Slab",
    descricao: "Serifada reta, de ar técnico. Boa para mecânica e construção.",
    peso: 700,
    gratis: false,
    classe: `${f_robotoslab.variable} ${corpo.variable}`,
  },
  cinzel: {
    chave: "cinzel",
    nome: "Cinzel",
    descricao: "Romana clássica em caixa alta. Boa para estética e tatuagem.",
    peso: 700,
    gratis: false,
    classe: `${f_cinzel.variable} ${corpo.variable}`,
  },
  alfaslab: {
    chave: "alfaslab",
    nome: "Alfa Slab",
    descricao: "Serifada de cartaz, forte. Boa para barbearia e churrasco.",
    peso: 400,
    gratis: false,
    classe: `${f_alfaslab.variable} ${corpo.variable}`,
  },
  youngserif: {
    chave: "youngserif",
    nome: "Young Serif",
    descricao: "Serifada com personalidade. Boa para estúdio e café.",
    peso: 400,
    gratis: false,
    classe: `${f_youngserif.variable} ${corpo.variable}`,
  },
  prata: {
    chave: "prata",
    nome: "Prata",
    descricao: "Serifada elegante, de revista. Boa para moda e beleza.",
    peso: 400,
    gratis: false,
    classe: `${f_prata.variable} ${corpo.variable}`,
  },
};

export const LISTA_COMBINACOES = Object.values(COMBINACOES);
export const LISTA_GRATIS = LISTA_COMBINACOES.filter((c) => c.gratis);
export const LISTA_PAGAS = LISTA_COMBINACOES.filter((c) => !c.gratis);

/** As chaves do plano gratuito, espelhadas na função protege_cobranca do banco. */
export const FONTES_GRATIS: ChaveFonte[] = LISTA_GRATIS.map((c) => c.chave);

/**
 * A letra que a página nova já traz. Todo mundo tem esta e mais quatro; as
 * outras trinta são do plano pago. A página gratuita precisa parecer
 * profissional, senão ninguém compartilha.
 */
export const FONTE_PADRAO: ChaveFonte = "moderno";

/** Verdadeiro quando o plano libera as trinta letras extras. */
export function podeEscolherFonte(plano: string): boolean {
  return plano === "pago";
}

/** A letra que vale agora: a escolhida, ou a padrão se o plano não a libera. */
export function chaveEfetiva(plano: string, chave: string | null | undefined): ChaveFonte {
  const c = COMBINACOES[(chave ?? "") as ChaveFonte];
  if (!c) return FONTE_PADRAO;
  return c.gratis || podeEscolherFonte(plano) ? c.chave : FONTE_PADRAO;
}

export function combinacao(chave: string | null | undefined): Combinacao {
  return COMBINACOES[(chave ?? "") as ChaveFonte] ?? COMBINACOES.moderno;
}
