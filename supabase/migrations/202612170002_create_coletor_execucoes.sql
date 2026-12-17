-- Migration 0002: Tabela coletor_execucoes para auditoria e métricas do coletor RSS + Gemini
-- Execute no Supabase SQL Editor ou via Supabase CLI (supabase db push).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.coletor_execucoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  iniciado_em timestamptz NOT NULL,
  duracao_ms integer NOT NULL DEFAULT 0,
  dry_run boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'sucesso' CHECK (status IN ('sucesso', 'parcial', 'erro')),
  feeds_ok jsonb NOT NULL DEFAULT '[]'::jsonb,
  feeds_falhos jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_coletado integer NOT NULL DEFAULT 0,
  pre_filtrados integer NOT NULL DEFAULT 0,
  ineditos integer NOT NULL DEFAULT 0,
  lotes_gemini integer NOT NULL DEFAULT 0,
  salvos integer NOT NULL DEFAULT 0,
  descartados integer NOT NULL DEFAULT 0,
  erros integer NOT NULL DEFAULT 0,
  detalhe_erro text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coletor_execucoes_iniciado_em
  ON public.coletor_execucoes (iniciado_em DESC);

ALTER TABLE public.coletor_execucoes ENABLE ROW LEVEL SECURITY;

-- Nenhuma política de SELECT para anon é criada por padrão (tabela operacional interna).
-- O coletor utiliza SUPABASE_SERVICE_ROLE_KEY, que ignora RLS com segurança no servidor/Actions.
