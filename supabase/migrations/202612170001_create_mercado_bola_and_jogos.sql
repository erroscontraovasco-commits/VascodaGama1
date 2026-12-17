-- Migration 0001: Tabelas mercado_bola e jogos para widgets dinâmicos do Radar Cruzmaltino
-- Execute no Supabase SQL Editor ou via Supabase CLI (supabase db push).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Tabela de movimentações do Mercado da Bola
CREATE TABLE IF NOT EXISTS public.mercado_bola (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jogador text NOT NULL,
  posicao text NOT NULL DEFAULT 'MEI',
  idade integer CHECK (idade IS NULL OR (idade >= 15 AND idade <= 50)),
  status text NOT NULL CHECK (status IN ('Fechados', 'Em Negociação', 'Sondagens', 'Saídas')),
  resumo text NOT NULL,
  clube_relacionado text NOT NULL DEFAULT '',
  ordem integer NOT NULL DEFAULT 100,
  ativo boolean NOT NULL DEFAULT true,
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mercado_bola_ativo_ordem
  ON public.mercado_bola (ativo, ordem ASC, atualizado_em DESC);

ALTER TABLE public.mercado_bola ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica mercado_bola" ON public.mercado_bola;
CREATE POLICY "Leitura publica mercado_bola"
  ON public.mercado_bola
  FOR SELECT
  TO anon, authenticated
  USING (ativo = true);

-- 2) Tabela de próximos jogos do Vasco da Gama
CREATE TABLE IF NOT EXISTS public.jogos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competicao text NOT NULL,
  rodada text NOT NULL,
  mandante text NOT NULL,
  visitante text NOT NULL,
  vasco_mandante boolean NOT NULL DEFAULT true,
  data_hora timestamptz NOT NULL,
  data_formatada text,
  horario text,
  estadio text NOT NULL,
  transmissao text NOT NULL DEFAULT 'A confirmar',
  status text NOT NULL DEFAULT 'agendado' CHECK (status IN ('agendado', 'ao_vivo', 'encerrado', 'adiado')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jogos_status_data_hora
  ON public.jogos (status, data_hora ASC);

ALTER TABLE public.jogos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica jogos" ON public.jogos;
CREATE POLICY "Leitura publica jogos"
  ON public.jogos
  FOR SELECT
  TO anon, authenticated
  USING (true);
