"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * O caminho de volta ao cadastro, e ele sabe se existe cadastro para continuar.
 *
 * O rascunho mora no aparelho (`entrais:cadastro`, ver FormularioCriar). Quem
 * saiu para ver o "Entrar" ou voltou à tela inicial perdia o fio: o único
 * caminho de volta era um "Criar agora" miúdo, escrito como se a pessoa nunca
 * tivesse começado. Com rascunho guardado e dentro da validade, o rótulo vira
 * "Continuar meu cadastro"; sem ele, é "Criar grátis", o mesmo da tela inicial.
 *
 * Começa com o rótulo neutro e troca depois de montar, porque o servidor não vê
 * o armazenamento do aparelho. O link leva a `/criar` nos dois casos, e é lá
 * que as respostas voltam sozinhas.
 */
const CHAVE = "entrais:cadastro";
const VALIDADE = 7 * 24 * 60 * 60 * 1000;

function temRascunho(): boolean {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto === null) return false;
    const d = JSON.parse(bruto) as { em?: number } & Record<string, unknown>;
    if (typeof d.em === "number" && Date.now() - d.em > VALIDADE) return false;
    return ["categoria", "livre", "nome", "slug"].some(
      (k) => typeof d[k] === "string" && d[k] !== "",
    );
  } catch {
    return false;
  }
}

export function LinkDoCadastro({ className }: { className?: string }) {
  const [continuar, setContinuar] = useState(false);
  useEffect(() => setContinuar(temRascunho()), []);

  return (
    <Link href="/criar" className={className}>
      {continuar ? "Continuar meu cadastro" : "Criar grátis"}
    </Link>
  );
}
