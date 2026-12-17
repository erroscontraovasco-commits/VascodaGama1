# Documentação de Migrations e SQL do Supabase

Este diretório (`supabase/migrations/`) contém as definições versionadas de banco de dados do **Radar Cruzmaltino**. As alterações **não são aplicadas automaticamente em produção** pela aplicação; execute-as manualmente via Supabase CLI ou SQL Editor do projeto.

## Ordem das Migrations

1. `supabase/migrations/202612170001_create_mercado_bola_and_jogos.sql`
   - Cria a tabela `public.mercado_bola` (movimentações do Mercado da Bola exibidas no `MercadoWidget`).
   - Cria a tabela `public.jogos` (calendário/próxima partida exibida no `ProximoJogoWidget`).
   - Cria índices de consulta e políticas RLS de leitura pública (`SELECT` para `anon` e `authenticated`).
2. `supabase/migrations/202612170002_create_coletor_execucoes.sql`
   - Cria a tabela `public.coletor_execucoes` para registrar métricas de execução do coletor automático (`coletor-vasco.js`): duração, feeds OK/falhos, lotes Gemini, salvos, descartados e erros.
   - Habilita RLS com acesso restrito (escrita feita pelo `SUPABASE_SERVICE_ROLE_KEY` do coletor).
3. `supabase/migrations/202612170003_add_imagem_fields_to_noticias.sql`
   - Adiciona as colunas opcionais `imagem_url` e `credito_imagem` na tabela `public.noticias` para exibição de imagens reais (`og:image`) com crédito discreto da fonte.
4. `supabase/migrations/202612170004_create_portal_completo_tables.sql`
   - Estende `public.jogos` com placar (`placar_mandante`, `placar_visitante`), escalações (`escalacao_mandante`, `escalacao_visitante`), `estatisticas` e `local_cidade`.
   - Cria `public.campeonato_classificacao` (tabela de classificação por competição/temporada).
   - Cria `public.elenco` (jogadores, número, posição, idade, foto, estatísticas individuais e comissão técnica).
   - Cria `public.enquetes` e `public.enquete_votos` (enquetes interativas e votação de Craque do Jogo com token único por navegador).
   - Cria `public.noticia_comentarios` (comentários da torcida nas matérias).
   - Cria políticas RLS de escrita para usuários autenticados (`authenticated`) para uso exclusivo do **Painel Administrativo** via Supabase Auth.

## Como aplicar no Supabase

### Opção A: Supabase CLI
```bash
supabase link --project-ref SEU_PROJECT_REF
supabase db push
```

### Opção B: SQL Editor do painel Supabase
1. Acesse **SQL Editor** no projeto Supabase.
2. Execute, nesta ordem, os arquivos:
   - `supabase/migrations/202612170001_create_mercado_bola_and_jogos.sql`
   - `supabase/migrations/202612170002_create_coletor_execucoes.sql`
   - `supabase/migrations/202612170003_add_imagem_fields_to_noticias.sql`
   - `supabase/migrations/202612170004_create_portal_completo_tables.sql`

## Configuração do Painel Administrativo (Supabase Auth)

1. No painel do Supabase, acesse **Authentication > Users** e crie o usuário administrador (e-mail e senha).
2. Em **Authentication > Providers > Email**, mantenha o cadastro público (`Allow new users to sign up`) desativado para que apenas contas criadas por você façam login no Painel Admin.
3. Os escudos dos clubes continuam sendo lidos apenas de `public/escudos/<slug>.svg|png|webp` — coloque os arquivos autorizados manualmente na pasta `public/escudos/`.

## Requisitos complementares recomendados para `noticias`

Certifique-se de que a tabela `public.noticias` possua:
- Constraint `UNIQUE` em `url_fonte` para suportar `upsert(..., { onConflict: 'url_fonte' })` sem fallback.
- Política RLS de `SELECT` para `anon` e `authenticated`.
- Replicação **Supabase Realtime** habilitada para `public.noticias` (Database > Publications > `supabase_realtime`).
