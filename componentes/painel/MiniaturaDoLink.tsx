"use client";

import { useEffect, useRef, useState } from "react";
import { lerMiniatura } from "@/app/painel/miniatura";
import type { Miniatura } from "@/lib/miniatura";

/**
 * O cartão do link, embaixo do endereço do botão: imagem de capa, título e o
 * nome do site, do jeito que o WhatsApp mostra quando o link é colado.
 *
 * Serve de conferência antes de salvar. Quem cola o link do produto errado vê
 * a foto do produto errado, e quem cola o link da loja vê a loja, sem sair do
 * painel para testar.
 *
 * Lê os dois campos pelo id, e não por estado: eles são os campos do painel
 * renderizados no servidor, e este pedaço só escuta. Aparece quando o botão é
 * "Abrir um link" e o endereço tem cara de endereço, e espera a pessoa parar de
 * digitar antes de pedir.
 */
export function MiniaturaDoLink({
  campoUrl,
  campoTipo,
}: {
  campoUrl: string;
  campoTipo: string;
}) {
  const [url, setUrl] = useState("");
  const [ligado, setLigado] = useState(false);
  const [estado, setEstado] = useState<
    | { tipo: "parado" }
    | { tipo: "lendo" }
    | { tipo: "pronto"; miniatura: Miniatura | null; pedido: string }
  >({ tipo: "parado" });
  const pedido = useRef(0);

  useEffect(() => {
    const ler = () => {
      const u = document.getElementById(campoUrl) as HTMLInputElement | null;
      const t = document.getElementById(campoTipo) as HTMLSelectElement | null;
      setUrl(u?.value.trim() ?? "");
      setLigado(t?.value === "link");
    };
    ler();
    const ouvir = (e: Event) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo?.id === campoUrl || alvo?.id === campoTipo) ler();
    };
    document.addEventListener("input", ouvir);
    document.addEventListener("change", ouvir);
    return () => {
      document.removeEventListener("input", ouvir);
      document.removeEventListener("change", ouvir);
    };
  }, [campoUrl, campoTipo]);

  const valeBuscar = ligado && /\S+\.\S+/.test(url);

  useEffect(() => {
    if (!valeBuscar) return;
    const este = ++pedido.current;
    const espera = setTimeout(async () => {
      setEstado({ tipo: "lendo" });
      let miniatura: Miniatura | null = null;
      try {
        miniatura = await lerMiniatura(url);
      } catch {
        miniatura = null;
      }
      if (este === pedido.current) setEstado({ tipo: "pronto", miniatura, pedido: url });
    }, 700);
    return () => clearTimeout(espera);
  }, [url, valeBuscar]);

  if (!valeBuscar || estado.tipo === "parado") return null;

  if (estado.tipo === "lendo") {
    return (
      <p aria-live="polite" className="text-sm text-suave">
        Lendo o link.
      </p>
    );
  }

  const m = estado.miniatura;
  const dominio = (() => {
    try {
      return new URL(/^https?:\/\//i.test(estado.pedido) ? estado.pedido : `https://${estado.pedido}`).hostname.replace(/^www\./, "");
    } catch {
      return estado.pedido;
    }
  })();

  return (
    <div aria-live="polite">
      <p className="mb-2 text-sm text-suave">O link abre esta página:</p>
      <div className="flex overflow-hidden rounded-xl border border-borda bg-superficie">
        {m?.imagem ? (
          // A imagem é de outro site, fora da lista do otimizador do Next, e
          // por isso `img` cru, sem enviar de onde veio o pedido.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={m.imagem}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-20 w-20 shrink-0 bg-fundo object-cover"
          />
        ) : null}
        <div className="min-w-0 px-3 py-2.5">
          <p className="truncate text-xs text-suave">{m?.site ?? dominio}</p>
          <p className="mt-0.5 line-clamp-2 text-sm font-medium text-texto">
            {m?.titulo ?? dominio}
          </p>
        </div>
      </div>
    </div>
  );
}
