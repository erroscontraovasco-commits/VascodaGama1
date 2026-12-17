# Guia de Deploy — Radar Cruzmaltino

O arquivo `render.yaml` na raiz do projeto configura o deploy como **Static Site** no **Render** (caso deseje utilizar outra plataforma como Vercel, Netlify ou Cloudflare Pages no lugar do marcador `[INFORME AQUI]`, adapte as regras de rewrite e headers equivalentes).

## O que está configurado em `render.yaml`

- **Build e publicação:** `npm ci && npm run build`, publicando `./dist`.
- **Fallback de SPA:** regra `rewrite` de `/*` para `/index.html`.
- **Cabeçalhos de segurança (`/*`):**
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` restritiva
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Content-Security-Policy`:
    - `default-src 'self'`
    - `script-src 'self'`
    - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com` (Google Fonts CSS)
    - `font-src 'self' https://fonts.gstatic.com data:` (arquivos de fonte do Google Fonts)
    - `img-src 'self' https: data:` (imagens locais, `og:image` externas HTTPS e inline SVG/data URIs)
    - `connect-src 'self' https://*.supabase.co wss://*.supabase.co` (REST e Realtime WebSocket do Supabase)
    - `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`
- **Cabeçalhos de cache:**
  - `/assets/*`: `public, max-age=31536000, immutable`
  - `/index.html`: `no-cache, no-store, must-revalidate`
  - `/manifest.webmanifest`, `/favicon.svg`, `/og-image.png`: `public, max-age=86400`

## Como testar a CSP (Content-Security-Policy)

1. **Verificar cabeçalho HTTP publicado:**
   ```bash
   curl -sI https://SEU-DOMINIO.onrender.com | grep -i content-security-policy
   ```
   Confirme que a política contém `https://fonts.googleapis.com`, `https://fonts.gstatic.com`, `https://*.supabase.co`, `wss://*.supabase.co` e `img-src 'self' https: data:`.

2. **Inspecionar violações no navegador (DevTools):**
   - Abra o portal em aba anônima com **DevTools → Console** e **Network**.
   - Verifique se não existem mensagens `Refused to load ... because it violates the following Content Security Policy directive`.
   - Confirme na aba **Network** que:
     - As fontes de `fonts.googleapis.com` / `fonts.gstatic.com` retornam status `200`.
     - As chamadas REST (`https://*.supabase.co/rest/v1/...`) e o canal Realtime (`wss://*.supabase.co/realtime/v1/websocket`) conectam sem bloqueio.
     - As imagens externas (`og:image`) e os escudos locais em `/escudos/` carregam com status `200` (ou acionam o fallback visual sem erro de CSP).
   - Teste também a rota de SPA acessando uma URL inexistente diretamente (ex.: `/noticias/teste`) e confirmando que o servidor responde com `/index.html` (status `200`) e a mesma CSP.

3. **Simular mudanças em modo de observação antes de endurecer regras:**
   - Caso queira testar diretivas novas sem quebrar usuários em produção, valide primeiro o cabeçalho no ambiente de **Preview** (Pull Request Preview do Render) ou usando `Content-Security-Policy-Report-Only` em staging.

## Variáveis de ambiente

### Hospedagem do portal (Frontend)
- `VITE_SUPABASE_URL`: `https://czjkkxsejmdmdlfhbvul.supabase.co`
- `VITE_SUPABASE_ANON_KEY`: chave pública (anon/publishable) do projeto Supabase

### Coletor automático (`coletor-vasco.js` / GitHub Actions)
- `GEMINI_API_KEY`: chave da API Gemini (Secret)
- `GEMINI_MODEL`: `gemini-3.5-flash-lite` (padrão)
- `GEMINI_MODEL_FALLBACK`: `gemini-3.8-flash` (padrão)
- `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` (Secrets)
