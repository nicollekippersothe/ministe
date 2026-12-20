"use server";

import { doDono } from "@/lib/dados";
import { buscarMiniatura, type Miniatura } from "@/lib/miniatura";
import { podeCatalogo } from "@/lib/plano";

/**
 * A miniatura do link do botão de um item, pedida pela tela do catálogo.
 *
 * Server Action é endereço público, então só quem tem página e catálogo
 * aberto pede: sem isso, qualquer um usaria o servidor para buscar endereços
 * alheios. A busca e as proteções dela moram em lib/miniatura.ts.
 */
export async function lerMiniatura(url: string): Promise<Miniatura | null> {
  if (typeof url !== "string" || url.length > 2048) return null;
  const negocio = await doDono();
  if (!podeCatalogo(negocio.plano)) return null;
  return buscarMiniatura(url);
}
