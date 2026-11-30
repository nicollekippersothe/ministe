-- 017: aparência da página (cores, formato do topo, botões) e travas do plano.
--
-- A escolha vive numa coluna jsonb, porque é um objeto pequeno e fechado que
-- só a página pública lê inteiro. O banco confere o formato; a conta de
-- contraste mora no código (lib/visual.ts) e roda na gravação e no render.
--
-- Aplicar ANTES de publicar o código que grava a coluna.

alter table public.negocios
  add column if not exists visual jsonb;

alter table public.negocios
  drop constraint if exists visual_formato;
alter table public.negocios
  add constraint visual_formato check (
    visual is null or (
      jsonb_typeof(visual) = 'object'
      and coalesce(visual ->> 'topo', 'capa') in ('capa', 'centro', 'arco', 'sem')
      and coalesce(visual ->> 'botoes', 'pilula') in ('pilula', 'suave', 'reto')
      and length(visual::text) <= 600
    )
  );

-- Personalizar é do plano pago: no gratuito o banco devolve o valor de antes,
-- em silêncio, igual faz com a letra. O conteúdo já gravado não é apagado.
create or replace function public.protege_cobranca()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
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
    if public.plano_de(old.id) <> 'pago' then
      new.fonte := old.fonte;
      new.visual := old.visual;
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
