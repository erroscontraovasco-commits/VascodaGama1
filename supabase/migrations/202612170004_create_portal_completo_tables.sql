-- Migration 0004: Extensões de jogos, classificação, elenco, enquetes, comentários e políticas RLS para o Painel Admin
-- Execute manualmente no Supabase SQL Editor ou via Supabase CLI (supabase db push).
-- NÃO altera dados existentes em produção.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Estender public.jogos com placar, escalações, estatísticas e local
ALTER TABLE public.jogos
  ADD COLUMN IF NOT EXISTS placar_mandante integer CHECK (placar_mandante IS NULL OR placar_mandante >= 0),
  ADD COLUMN IF NOT EXISTS placar_visitante integer CHECK (placar_visitante IS NULL OR placar_visitante >= 0),
  ADD COLUMN IF NOT EXISTS escalacao_mandante jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS escalacao_visitante jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS estatisticas jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS local_cidade text;

CREATE INDEX IF NOT EXISTS idx_jogos_data_hora_desc
  ON public.jogos (data_hora DESC);

-- 2) Classificação de campeonatos
CREATE TABLE IF NOT EXISTS public.campeonato_classificacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competicao text NOT NULL,
  temporada text NOT NULL DEFAULT '2027',
  posicao integer NOT NULL CHECK (posicao >= 1),
  clube text NOT NULL,
  pontos integer NOT NULL DEFAULT 0,
  jogos integer NOT NULL DEFAULT 0,
  vitorias integer NOT NULL DEFAULT 0,
  empates integer NOT NULL DEFAULT 0,
  derrotas integer NOT NULL DEFAULT 0,
  gols_pro integer NOT NULL DEFAULT 0,
  gols_contra integer NOT NULL DEFAULT 0,
  saldo_gols integer NOT NULL DEFAULT 0,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_classificacao_competicao_posicao
  ON public.campeonato_classificacao (competicao, temporada, posicao ASC);

ALTER TABLE public.campeonato_classificacao ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica classificacao" ON public.campeonato_classificacao;
CREATE POLICY "Leitura publica classificacao"
  ON public.campeonato_classificacao
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3) Elenco e comissão técnica
CREATE TABLE IF NOT EXISTS public.elenco (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  numero_camisa integer CHECK (numero_camisa IS NULL OR (numero_camisa >= 1 AND numero_camisa <= 99)),
  posicao text NOT NULL DEFAULT 'MEI',
  idade integer CHECK (idade IS NULL OR (idade >= 15 AND idade <= 80)),
  foto_url text,
  eh_comissao boolean NOT NULL DEFAULT false,
  cargo text,
  jogos integer NOT NULL DEFAULT 0,
  gols integer NOT NULL DEFAULT 0,
  assistencias integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 100,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_elenco_ativo_ordem
  ON public.elenco (ativo, eh_comissao, ordem ASC, nome ASC);

ALTER TABLE public.elenco ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica elenco" ON public.elenco;
CREATE POLICY "Leitura publica elenco"
  ON public.elenco
  FOR SELECT
  TO anon, authenticated
  USING (ativo = true);

-- 4) Enquetes e votação de Craque do Jogo
CREATE TABLE IF NOT EXISTS public.enquetes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descricao text,
  tipo text NOT NULL DEFAULT 'enquete' CHECK (tipo IN ('enquete', 'craque_jogo')),
  opcoes jsonb NOT NULL DEFAULT '[]'::jsonb,
  encerrada boolean NOT NULL DEFAULT false,
  criada_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enquete_votos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquete_id uuid NOT NULL REFERENCES public.enquetes(id) ON DELETE CASCADE,
  opcao_id text NOT NULL,
  voto_token text NOT NULL,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_enquete_voto_token UNIQUE (enquete_id, voto_token)
);

CREATE INDEX IF NOT EXISTS idx_enquete_votos_enquete_opcao
  ON public.enquete_votos (enquete_id, opcao_id);

ALTER TABLE public.enquetes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_votos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica enquetes" ON public.enquetes;
CREATE POLICY "Leitura publica enquetes"
  ON public.enquetes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Leitura publica enquete_votos" ON public.enquete_votos;
CREATE POLICY "Leitura publica enquete_votos"
  ON public.enquete_votos
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Voto publico em enquete aberta" ON public.enquete_votos;
CREATE POLICY "Voto publico em enquete aberta"
  ON public.enquete_votos
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(opcao_id)) > 0
    AND char_length(trim(voto_token)) >= 8
    AND EXISTS (
      SELECT 1 FROM public.enquetes e
      WHERE e.id = enquete_id AND e.encerrada = false
    )
  );

-- 5) Comentários da torcida nas notícias
CREATE TABLE IF NOT EXISTS public.noticia_comentarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  noticia_id text NOT NULL,
  autor_nome text NOT NULL,
  conteudo text NOT NULL,
  aprovado boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_comentario_autor_len CHECK (char_length(trim(autor_nome)) BETWEEN 2 AND 48),
  CONSTRAINT chk_comentario_conteudo_len CHECK (char_length(trim(conteudo)) BETWEEN 3 AND 600)
);

CREATE INDEX IF NOT EXISTS idx_noticia_comentarios_noticia
  ON public.noticia_comentarios (noticia_id, criado_em DESC);

ALTER TABLE public.noticia_comentarios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica comentarios aprovados" ON public.noticia_comentarios;
CREATE POLICY "Leitura publica comentarios aprovados"
  ON public.noticia_comentarios
  FOR SELECT
  TO anon, authenticated
  USING (aprovado = true);

DROP POLICY IF EXISTS "Publicar comentario torcida" ON public.noticia_comentarios;
CREATE POLICY "Publicar comentario torcida"
  ON public.noticia_comentarios
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    aprovado = true
    AND char_length(trim(noticia_id)) > 0
    AND char_length(trim(autor_nome)) BETWEEN 2 AND 48
    AND char_length(trim(conteudo)) BETWEEN 3 AND 600
  );

-- 6) Políticas de gestão autenticada (Painel Administrativo via Supabase Auth)
-- Recomenda-se restringir o cadastro público em Authentication > Providers > Email
-- para permitir apenas administradores autorizados.

DROP POLICY IF EXISTS "Admin gerencia noticias" ON public.noticias;
CREATE POLICY "Admin gerencia noticias"
  ON public.noticias
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gerencia mercado_bola" ON public.mercado_bola;
CREATE POLICY "Admin gerencia mercado_bola"
  ON public.mercado_bola
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gerencia jogos" ON public.jogos;
CREATE POLICY "Admin gerencia jogos"
  ON public.jogos
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gerencia classificacao" ON public.campeonato_classificacao;
CREATE POLICY "Admin gerencia classificacao"
  ON public.campeonato_classificacao
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gerencia elenco" ON public.elenco;
CREATE POLICY "Admin gerencia elenco"
  ON public.elenco
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gerencia enquetes" ON public.enquetes;
CREATE POLICY "Admin gerencia enquetes"
  ON public.enquetes
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
