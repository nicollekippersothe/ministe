"use client";

import { useState } from "react";
import { PASTA_DO_ITEM } from "@/lib/supabase/imagens";
import { EnvioDeImagem } from "./EnvioDeImagem";

/**
 * A foto do item que ainda vai nascer, dentro do acrescentar.
 *
 * É o mesmo cartão de imagem das linhas da lista, com uma diferença: o arquivo
 * sobe para o bucket na hora, mas o caminho fica aqui, num campo escondido, e
 * vai junto com o "Acrescentar ao catálogo". Antes o acrescentar pedia só nome
 * e preço, e a foto exigia acrescentar, achar a linha nova e abrir de novo.
 *
 * Quem confere o caminho é `acrescentarItem`, do lado do servidor: este campo é
 * só o transporte, e o que chega nele pode ter sido escrito à mão.
 *
 * Trocar a foto antes de acrescentar deixa o arquivo anterior no bucket, sem
 * linha apontando para ele. É o caso que a varredura de `imagens_orfas` existe
 * para recolher, e apagar daqui exigiria conferir dono de arquivo no navegador.
 */
export function FotoDoNovoItem({ ligado }: { ligado: boolean }) {
  const [foto, setFoto] = useState<{
    caminho: string;
    largura?: number;
    altura?: number;
  } | null>(null);

  return (
    <div>
      <EnvioDeImagem
        pasta={PASTA_DO_ITEM}
        chave="novo"
        atual={null}
        nome="Foto do item novo"
        ligado={ligado}
        atualizar={false}
        pronto="Pronto. A foto entra no item ao acrescentar."
        gravar={async (caminho, medida) => {
          setFoto(caminho === null ? null : { caminho, ...medida });
          return { ok: true, anterior: null };
        }}
      />
      {foto ? (
        <>
          <input type="hidden" name="novo-foto" value={foto.caminho} />
          <input type="hidden" name="novo-foto-largura" value={foto.largura ?? ""} />
          <input type="hidden" name="novo-foto-altura" value={foto.altura ?? ""} />
        </>
      ) : null}
    </div>
  );
}
