import type { IconeLink } from "@/lib/tipos";

type Props = { className?: string };

export function IconeWhatsapp({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.25 8.24a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.17 8.17 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24Zm-2.5 4.13c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02s.87 2.34.99 2.5c.12.16 1.7 2.6 4.13 3.64.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.43-.59 1.63-1.15.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.53-1.32-.75-1.8-.18-.4-.36-.4-.53-.41h-.5Z" />
    </svg>
  );
}

export function IconeRelogio({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function IconePin({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M20 10c0 5.2-8 12-8 12s-8-6.8-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="2.8" />
    </svg>
  );
}

/**
 * Seta de avançar. Diferente da IconeSeta, que é a diagonal de "abre em outra
 * aba": esta aponta para o lado e quer dizer "próximo", que é outra coisa.
 */
export function IconeAvancar({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/**
 * Entrar. A porta aberta e a seta atravessando ela.
 *
 * O desenho rima com o símbolo da marca de propósito: lá é o arco entreaberto
 * de quem recebe, aqui é a mesma porta vista de quem chega. O símbolo em si
 * fica intocado em `lib/simbolo.ts`, porque ele vem do guia de marca e tem
 * um lugar só.
 *
 * A seta entra pela esquerda e para na soleira, e não atravessa o batente: a
 * ponta encostando na linha é o que faz o glifo dizer "entra aqui" em 20px.
 */
export function IconeEntrar({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" />
      <path d="m9.5 8.5 3.5 3.5-3.5 3.5" />
      <path d="M13 12H4" />
    </svg>
  );
}

export function IconeSeta({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function IconeInstagram({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconeSacola({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  );
}

function IconeGlobo({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9h17M3.5 15h17M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
    </svg>
  );
}

function IconeLinkedin({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
      <path d="M8 11v5.5" />
      <circle cx="8" cy="7.9" r="0.9" fill="currentColor" stroke="none" />
      <path d="M12 16.5V11m0 2.6a2.6 2.6 0 0 1 5.2 0v2.9" />
    </svg>
  );
}

function IconeSpotify({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M7 9.6c3.4-1 7-.7 10 1" />
      <path d="M7.6 12.7c2.8-.8 5.6-.5 8.2 1" />
      <path d="M8.2 15.5c2.2-.6 4.3-.4 6.3.7" />
    </svg>
  );
}

function IconeTiktok({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M14 3.5v11.2a3.7 3.7 0 1 1-3.7-3.7" />
      <path d="M14 3.5c.3 2.4 1.9 4.1 4.5 4.3" />
    </svg>
  );
}

export function IconeDoLink({
  icone,
  className,
}: {
  icone: IconeLink;
  className?: string;
}) {
  if (icone === "instagram") return <IconeInstagram className={className} />;
  if (icone === "linkedin") return <IconeLinkedin className={className} />;
  if (icone === "spotify") return <IconeSpotify className={className} />;
  if (icone === "tiktok") return <IconeTiktok className={className} />;
  if (icone === "mapa") return <IconePin className={className} />;
  if (icone === "ifood" || icone === "loja")
    return <IconeSacola className={className} />;
  if (icone === "telefone") return <IconeTelefone className={className} />;
  if (icone === "agenda") return <IconeAgenda className={className} />;
  if (icone === "cardapio") return <IconeCardapio className={className} />;
  return <IconeGlobo className={className} />;
}

export function IconeLoja({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M4 10h16v10H4z" />
      <path d="M3 5h18l-1.4 5H4.4z" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

export function IconeLetras({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M4 18 9.2 6l5.2 12M5.8 14h6.8" />
      <path d="M16.5 18V11h2.2a2.4 2.4 0 0 1 0 4.8h-2.2" />
    </svg>
  );
}

export function IconeTelefone({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M6.5 3h3l1.5 4-2 1.3a12 12 0 0 0 5.7 5.7L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.2 2 2 0 0 1 5.5 3Z" />
    </svg>
  );
}

export function IconeAgenda({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="m9.5 15 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

export function IconeCardapio({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9.5 12h6M9.5 16h4" />
    </svg>
  );
}

/**
 * Subir e descer, os dois botões que ordenam as listas do painel.
 *
 * A seta cheia, de ponta a ponta, e não o chevron sozinho: no tamanho de um
 * botão de dedo o chevron vira um risco torto, e a seta inteira diz para onde a
 * linha vai. Ver `componentes/painel/Ordem.tsx`.
 */
export function IconeSubir({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </svg>
  );
}

export function IconeDescer({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 5v14M5.5 12.5 12 19l6.5-6.5" />
    </svg>
  );
}

/**
 * A ponta de seta que abre a lista de um campo de escolha.
 *
 * Existe porque o desenho nativo do `select` põe a seta encostada na borda
 * direita, e a distância dela até a borda é do navegador, e nunca da nossa
 * classe de respiro. Com `appearance-none` mais esta seta desenhada por nós, a
 * folga passa a ser a mesma dos outros campos do formulário.
 */
export function IconeAbrirLista({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Dois elos de corrente, para a seção dos links extras da página. */
export function IconeElo({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3" />
      <path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3" />
    </svg>
  );
}

export function IconeLapis({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14.5 7.5 3 3" />
    </svg>
  );
}
