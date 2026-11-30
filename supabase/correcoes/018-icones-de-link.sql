-- 018: três ícones novos nos links e nos botões: LinkedIn, Spotify e TikTok.
--
-- Ícone é enfeite de exibição. A lista do banco precisa conhecer os nomes novos,
-- senão a gravação de um link com o ícone novo é recusada pela restrição.
-- Aplicar ANTES de publicar o código que oferece os três na tela.

alter table public.links
  drop constraint if exists icone_conhecido,
  add constraint icone_conhecido check (
    icone in ('instagram', 'mapa', 'ifood', 'site', 'link',
              'telefone', 'agenda', 'cardapio', 'loja',
              'linkedin', 'spotify', 'tiktok')
  );
