-- Migration 0003: Colunas de imagem real (og:image) e crédito editorial na tabela noticias
-- Execute no Supabase SQL Editor ou via Supabase CLI (supabase db push).

ALTER TABLE public.noticias
  ADD COLUMN IF NOT EXISTS imagem_url text,
  ADD COLUMN IF NOT EXISTS credito_imagem text;

COMMENT ON COLUMN public.noticias.imagem_url IS 'URL HTTPS validada da imagem (og:image) extraída pelo coletor.';
COMMENT ON COLUMN public.noticias.credito_imagem IS 'Crédito editorial da imagem (nome do veículo/fonte original).';
