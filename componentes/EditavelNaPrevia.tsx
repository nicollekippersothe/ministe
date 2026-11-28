import type { ReactNode } from "react";
import { IconeLapis } from "@/componentes/Icones";

/**
 * Um bloco da página com um lápis no canto, só na prévia do painel.
 *
 * A prévia ao lado do formulário é a página de verdade dentro de um iframe, e
 * o lápis leva ao campo que edita aquele bloco: `target="_top"` troca a janela
 * do painel, e não só a do iframe. Sem `ativo` (a página pública, a prévia
 * cheia, o monitor do visitante) devolve os filhos como estão, sem nenhum
 * elemento a mais.
 *
 * O alvo tem 44px porque a prévia também abre no celular, e o lápis cobre o
 * canto do bloco sem empurrar nada: é `absolute`, num `relative` que não muda
 * o fluxo.
 */
export function EditavelNaPrevia({
  ativo,
  href,
  rotulo,
  children,
}: {
  ativo: boolean;
  href: string;
  /** O que o leitor de tela diz: "Editar o nome e a frase". */
  rotulo: string;
  children: ReactNode;
}) {
  if (!ativo) return <>{children}</>;

  return (
    <div className="relative">
      {children}
      <a
        href={href}
        target="_top"
        aria-label={rotulo}
        title={rotulo}
        className="absolute top-1 right-1 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-borda bg-superficie text-texto shadow-sm hover:text-destaque focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
      >
        <IconeLapis className="h-4.5 w-4.5" />
      </a>
    </div>
  );
}
