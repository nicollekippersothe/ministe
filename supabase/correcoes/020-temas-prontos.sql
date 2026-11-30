-- =============================================================================
-- Correção 020: os cinco temas prontos
-- =============================================================================
-- Rodar no SQL Editor. Idempotente. Aplicar ANTES de publicar o código.
--
-- O painel passa a oferecer os cinco temas de app/globals.css a todo mundo,
-- inclusive no plano gratuito. A constraint só aceitava três.

begin;

alter table public.negocios drop constraint if exists tema_conhecido;
alter table public.negocios add constraint tema_conhecido check (
  tema in ('areia', 'noite', 'menta', 'cosmico', 'minimal')
);

commit;
