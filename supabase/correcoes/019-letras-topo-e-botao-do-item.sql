-- =============================================================================
-- Correção 019: trinta e cinco letras, topo e botões abertos, botão por item
-- =============================================================================
-- Rodar no SQL Editor. Idempotente. Aplicar ANTES de publicar o código.
--
-- 1. A lista de letras passa de cinco para trinta e cinco. As cinco primeiras
--    valem no plano gratuito, e as trinta novas são do plano pago.
-- 2. protege_cobranca deixa o plano gratuito trocar a letra entre as cinco, o
--    formato do topo e o desenho dos botoes. As cores continuam do plano pago.
-- 3. Cada item do catalogo ganha o botao proprio: WhatsApp (padrao), um link
--    com texto livre, ou nenhum.

begin;

alter table public.negocios drop constraint if exists fonte_conhecida;
alter table public.negocios add constraint fonte_conhecida check (
  fonte in ('moderno', 'editorial', 'artesanal', 'marcante', 'direto', 'playfair', 'lora', 'cormorant', 'dmserif', 'baskerville', 'fatface', 'bebas', 'oswald', 'montserrat', 'poppins', 'raleway', 'quicksand', 'nunito', 'grotesk', 'syne', 'manrope', 'outfit', 'sora', 'lexend', 'josefin', 'caveat', 'pacifico', 'dancing', 'fredoka', 'bitter', 'robotoslab', 'cinzel', 'alfaslab', 'youngserif', 'prata')
);

create or replace function public.protege_cobranca()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_visual jsonb;
begin
  if current_user in ('service_role', 'postgres') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plano := 'gratuito';
    new.plano_expira_em := null;
    new.status := 'ativo';
    new.fonte := 'moderno';
    new.visual := null;
  else
    -- No plano gratuito valem cinco letras, o formato do topo e o desenho dos
    -- botoes. As outras trinta letras e as cores sao do plano pago, e o banco
    -- devolve o valor de antes, em silencio.
    if public.plano_de(old.id) <> 'pago' then
      if new.fonte not in ('moderno', 'editorial', 'artesanal', 'marcante', 'direto') then
        new.fonte := old.fonte;
      end if;
      v_visual := jsonb_strip_nulls(jsonb_build_object(
        'cores', old.visual -> 'cores',
        'topo', new.visual -> 'topo',
        'botoes', new.visual -> 'botoes'
      ));
      new.visual := nullif(v_visual, '{}'::jsonb);
    end if;
    new.plano := old.plano;
    new.plano_expira_em := old.plano_expira_em;
    new.status := old.status;
    new.dono_id := old.dono_id;
    new.criado_em := old.criado_em;
  end if;

  return new;
end;
$$;

alter table public.itens
  add column if not exists botao_tipo text not null default 'whatsapp',
  add column if not exists botao_rotulo text,
  add column if not exists botao_url text;

alter table public.itens drop constraint if exists botao_tipo_conhecido;
alter table public.itens add constraint botao_tipo_conhecido
  check (botao_tipo in ('whatsapp', 'link', 'nenhum'));

alter table public.itens drop constraint if exists botao_rotulo_tamanho;
alter table public.itens add constraint botao_rotulo_tamanho
  check (botao_rotulo is null or length(btrim(botao_rotulo)) between 1 and 30);

-- O endereco passa pela mesma conferencia dos outros links (correcao 015).
alter table public.itens drop constraint if exists botao_url_valido;
alter table public.itens add constraint botao_url_valido check (
  botao_url is null or (botao_tipo = 'link' and public.endereco_de_link_valido(botao_url))
);

commit;
