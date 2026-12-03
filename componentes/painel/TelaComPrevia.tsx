import type { ReactNode } from "react";
import { PreviaAoVivo } from "./PreviaAoVivo";

/**
 * O formulário à esquerda, a sua página de verdade à direita.
 *
 * É o "formato de painel, aproveitar os espaços" pedido pela dona. No monitor,
 * a tela de edição deixa de ser uma coluna estreita com um vazio enorme ao
 * lado, e passa a mostrar a página tomando forma enquanto ela edita. No celular
 * a prévia vem primeiro, pequena e grudada no alto (ver PreviaAoVivo), e o
 * formulário ocupa a largura toda embaixo dela.
 *
 * A `chave` faz o iframe da prévia recarregar quando o dado muda: cada Salvar
 * remonta a tela do painel com dados novos, e uma chave montada a partir deles
 * troca, então a prévia busca a página atualizada.
 */
export function TelaComPrevia({
  chave,
  grande = false,
  children,
}: {
  chave: string;
  /** Prévia maior no celular, para telas de uma pergunta por vez. */
  grande?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,36rem)_auto] lg:items-start lg:gap-10">
      <div className="lg:min-w-0">{children}</div>
      <PreviaAoVivo chave={chave} grande={grande} />
    </div>
  );
}
