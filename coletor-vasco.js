import 'dotenv/config';
import Parser from 'rss-parser';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const SUPABASE_URL = (
  process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
)?.trim();
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!GEMINI_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    'Erro: Defina GEMINI_API_KEY, SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente.'
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (compatible; RadarCruzmaltinoBot/1.0; +https://vasco.com.br)',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
  customFields: {
    item: [
      ['source', 'rssSource'],
      ['media:group', 'mediaGroup'],
    ],
  },
});

const FEEDS_VASCO = [
  {
    nomePadrao: 'Google News',
    url: 'https://news.google.com/rss/search?q=Vasco+da+Gama+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
    tipoMidia: 'Artigo',
    extrairFonteDoTitulo: true,
  },
  {
    nomePadrao: 'ge',
    url: 'https://pox.globo.com/rss/ge/futebol/times/vasco',
    fallbackUrl: 'https://ge.globo.com/rss/ge/futebol/times/vasco/',
    tipoMidia: 'Artigo',
    extrairFonteDoTitulo: false,
  },
  {
    nomePadrao: 'VascoTV',
    url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCZD5qcen7lbLPFTjfvdLFcw',
    tipoMidia: 'Vídeo',
    extrairFonteDoTitulo: false,
  },
];

const CATEGORIAS_VALIDAS = new Set([
  'Mercado da Bola',
  'Futebol Profissional',
  'Bastidores & SAF',
  'São Januário',
  'Base',
  'Feminino',
  'Vídeos',
]);

const STATUS_VALIDOS = new Set(['Oficial', 'Apuração', 'Especulação']);

const MAX_ITENS_POR_EXECUCAO = 25;
const RELEVANCIA_MINIMA = 60;

function limparHtml(texto = '') {
  return String(texto)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarUrl(rawUrl = '') {
  try {
    const u = new URL(rawUrl.trim());
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(
      (param) => u.searchParams.delete(param)
    );
    return u.toString();
  } catch {
    return String(rawUrl).trim();
  }
}

function extrairFonteETitulo(item, feedConfig) {
  let titulo = limparHtml(item.title || '');
  let nomeFonte = feedConfig.nomePadrao;

  if (item.rssSource) {
    if (typeof item.rssSource === 'string') {
      nomeFonte = limparHtml(item.rssSource) || nomeFonte;
    } else if (typeof item.rssSource._ === 'string') {
      nomeFonte = limparHtml(item.rssSource._) || nomeFonte;
    }
  }

  if (feedConfig.extrairFonteDoTitulo) {
    const idxSeparador = titulo.lastIndexOf(' - ');
    if (idxSeparador > 15) {
      const possivelFonte = titulo.slice(idxSeparador + 3).trim();
      if (possivelFonte.length > 1 && possivelFonte.length <= 45) {
        if (nomeFonte === 'Google News') {
          nomeFonte = possivelFonte;
        }
        titulo = titulo.slice(0, idxSeparador).trim();
      }
    }
  }

  return { titulo, nomeFonte };
}

function obterDescricaoBruta(item) {
  const mediaDesc = item.mediaGroup?.['media:description']?.[0];
  const bruto =
    item.contentSnippet || item.summary || item.content || mediaDesc || '';
  return limparHtml(bruto).slice(0, 1200);
}

function normalizarDataPublicacao(item) {
  const rawDate = item.isoDate || item.pubDate || item.published;
  if (!rawDate) return new Date().toISOString();
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

async function lerFeedComFallback(feedConfig) {
  try {
    return await parser.parseURL(feedConfig.url);
  } catch (err) {
    if (feedConfig.fallbackUrl) {
      try {
        return await parser.parseURL(feedConfig.fallbackUrl);
      } catch (fallbackErr) {
        console.warn(
          `Falha ao ler feed ${feedConfig.nomePadrao}:`,
          fallbackErr.message
        );
        return null;
      }
    }
    console.warn(`Falha ao ler feed ${feedConfig.nomePadrao}:`, err.message);
    return null;
  }
}

async function coletarFeeds() {
  const resultados = await Promise.all(
    FEEDS_VASCO.map(async (feedConfig) => {
      const feed = await lerFeedComFallback(feedConfig);
      if (!feed?.items?.length) return [];

      return feed.items
        .map((item) => {
          const url_fonte = normalizarUrl(item.link || item.id || '');
          if (!url_fonte) return null;

          const { titulo, nomeFonte } = extrairFonteETitulo(item, feedConfig);
          if (!titulo) return null;

          return {
            titulo_original: titulo,
            descricao_bruta: obterDescricaoBruta(item),
            url_fonte,
            nome_fonte: nomeFonte,
            tipo_midia: feedConfig.tipoMidia,
            publicado_em: normalizarDataPublicacao(item),
          };
        })
        .filter(Boolean);
    })
  );

  // Deduplica dentro da mesma coleta mantendo a ordem mais recente
  const mapaUnico = new Map();
  for (const item of resultados.flat()) {
    if (!mapaUnico.has(item.url_fonte)) {
      mapaUnico.set(item.url_fonte, item);
    }
  }

  return Array.from(mapaUnico.values()).sort(
    (a, b) => new Date(b.publicado_em).getTime() - new Date(a.publicado_em).getTime()
  );
}

async function filtrarNovasNoticias(itens) {
  if (itens.length === 0) return [];

  const urlsExistentes = new Set();
  const tamanhoLote = 50;

  for (let i = 0; i < itens.length; i += tamanhoLote) {
    const loteUrls = itens.slice(i, i + tamanhoLote).map((x) => x.url_fonte);
    const { data, error } = await supabase
      .from('noticias')
      .select('url_fonte')
      .in('url_fonte', loteUrls);

    if (error) {
      throw new Error(`Erro ao consultar duplicatas no Supabase: ${error.message}`);
    }

    for (const row of data ?? []) {
      if (row.url_fonte) urlsExistentes.add(row.url_fonte);
    }
  }

  return itens
    .filter((item) => !urlsExistentes.has(item.url_fonte))
    .slice(0, MAX_ITENS_POR_EXECUCAO);
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function classificarEResumirComGemini(item, tentativa = 1) {
  const systemInstruction = `Você é o editor-chefe do portal RADAR CRUZMALTINO, especializado no Club de Regatas Vasco da Gama.
Analise a matéria ou vídeo abaixo e retorne apenas JSON válido seguindo o schema.

Regras editoriais obrigatórias:
1. Defina "relevante": false para clickbait ("BOMBA!", "VOCÊ NÃO VAI ACREDITAR"), casas de apostas, promoções, matérias genéricas onde o Vasco é apenas citado de passagem, ou conteúdos sem valor jornalístico para o torcedor do Vasco.
2. "titulo_limpo": reescreva de forma jornalística, clara, objetiva, sem caixa alta apelativa e sem sufixo do veículo.
3. "resumo": escreva exatamente 2 frases curtas, informativas e imparciais em português do Brasil.
4. "categoria": escolha estritamente uma entre:
   - "Vídeos" (use sempre que tipo_midia for Vídeo ou for conteúdo audiovisual da VascoTV/setoristas)
   - "Mercado da Bola" (contratações, negociações, saídas, renovações, sondagens)
   - "Bastidores & SAF" (diretoria, finanças, conselho, contratos comerciais, gestão SAF)
   - "São Januário" (estádio, gramado, reforma, potencial construtivo, ingressos/mandos)
   - "Base" (Sub-20, Sub-17, Copinha, CT de Caxias)
   - "Feminino" (Meninas da Colina, Brasileirão Feminino)
   - "Futebol Profissional" (treinos, jogos, escalação, comissão técnica, lesões)
5. "status":
   - "Oficial": anúncio confirmado pelo clube, boletim oficial, súmula, entrevista coletiva ou vídeo oficial da VascoTV.
   - "Apuração": reportagem jornalística com fatos apurados por veículos confiáveis (ex: ge, UOL, Netvasco, setoristas).
   - "Especulação": rumor, oferecimento por empresários, interesse preliminar sem confirmação.
6. "relevancia": número inteiro de 0 a 100 (dê >= 75 para fatos oficiais, jogos, contratações encaminhadas e SAF; < 60 para notas fracas ou clickbait).`;

  const prompt = `Título original: ${item.titulo_original}
Fonte: ${item.nome_fonte}
Tipo de mídia: ${item.tipo_midia}
Publicado em: ${item.publicado_em}
Texto de apoio: ${item.descricao_bruta || 'Sem descrição adicional no RSS.'}`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-2.5-flash',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            relevante: {
              type: 'boolean',
              description: 'Se a notícia deve ser publicada no portal.',
            },
            titulo_limpo: {
              type: 'string',
              description: 'Título jornalístico direto sem clickbait.',
            },
            resumo: {
              type: 'string',
              description: 'Resumo objetivo em 2 frases.',
            },
            categoria: {
              type: 'string',
              enum: [
                'Mercado da Bola',
                'Futebol Profissional',
                'Bastidores & SAF',
                'São Januário',
                'Base',
                'Feminino',
                'Vídeos',
              ],
            },
            status: {
              type: 'string',
              enum: ['Oficial', 'Apuração', 'Especulação'],
            },
            relevancia: {
              type: 'integer',
              description: 'Pontuação editorial de 0 a 100.',
            },
          },
          required: [
            'relevante',
            'titulo_limpo',
            'resumo',
            'categoria',
            'status',
            'relevancia',
          ],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      throw new Error('Resposta vazia do Gemini');
    }

    return JSON.parse(jsonStr);
  } catch (err) {
    const mensagem = err?.message || String(err);
    const isRateLimit =
      mensagem.includes('429') || mensagem.includes('RESOURCE_EXHAUSTED');

    if (isRateLimit && tentativa < 3) {
      const esperaMs = 3000 * tentativa;
      console.warn(`Rate limit Gemini; aguardando ${esperaMs}ms...`);
      await esperar(esperaMs);
      return classificarEResumirComGemini(item, tentativa + 1);
    }
    throw err;
  }
}

async function executarColetor() {
  console.log('[Coletor Vasco] Iniciando leitura dos feeds RSS...');
  const itensBrutos = await coletarFeeds();
  console.log(`[Coletor Vasco] ${itensBrutos.length} itens encontrados nos feeds.`);

  const novosItens = await filtrarNovasNoticias(itensBrutos);
  console.log(
    `[Coletor Vasco] ${novosItens.length} itens inéditos para classificação.`
  );

  if (novosItens.length === 0) {
    console.log('[Coletor Vasco] Nenhuma novidade para processar.');
    return;
  }

  let salvos = 0;
  let descartados = 0;
  let erros = 0;

  for (const item of novosItens) {
    try {
      const analise = await classificarEResumirComGemini(item);
      const relevancia = Number(analise.relevancia ?? 0);

      if (!analise.relevante || relevancia < RELEVANCIA_MINIMA) {
        descartados += 1;
        console.log(
          `[Descartado] (${relevancia}) ${item.titulo_original}`
        );
        await esperar(800);
        continue;
      }

      const categoriaFinal =
        item.tipo_midia === 'Vídeo'
          ? 'Vídeos'
          : CATEGORIAS_VALIDAS.has(analise.categoria)
          ? analise.categoria
          : 'Futebol Profissional';

      const statusFinal = STATUS_VALIDOS.has(analise.status)
        ? analise.status
        : 'Apuração';

      const registro = {
        titulo_limpo: String(analise.titulo_limpo || item.titulo_original).trim(),
        resumo: String(analise.resumo || item.descricao_bruta).trim(),
        url_fonte: item.url_fonte,
        nome_fonte: item.nome_fonte,
        tipo_midia: item.tipo_midia,
        categoria: categoriaFinal,
        status: statusFinal,
        relevancia: Math.min(100, Math.max(0, Math.round(relevancia))),
        publicado_em: item.publicado_em,
      };

      const { error: insertError } = await supabase
        .from('noticias')
        .insert(registro);

      if (insertError) {
        // Ignora conflito caso haja UNIQUE constraint em url_fonte
        if (insertError.code === '23505') {
          console.log(`[Duplicata ignorada] ${registro.url_fonte}`);
        } else {
          erros += 1;
          console.error(
            `[Erro Supabase] ${registro.url_fonte}: ${insertError.message}`
          );
        }
      } else {
        salvos += 1;
        console.log(
          `[Salvo] [${registro.status}] [${registro.categoria}] ${registro.titulo_limpo}`
        );
      }

      await esperar(1000);
    } catch (err) {
      erros += 1;
      console.error(
        `[Erro ao processar] ${item.url_fonte}:`,
        err?.message || err
      );
    }
  }

  console.log(
    `[Coletor Vasco] Finalizado — Salvos: ${salvos} | Descartados: ${descartados} | Erros: ${erros}`
  );
}

executarColetor().catch((err) => {
  console.error('[Coletor Vasco] Falha crítica:', err);
  process.exit(1);
});
