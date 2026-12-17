import { HERO_BASE_MEDIA, HERO_TREINO_MEDIA } from '../assets/heroMedia';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  CategoriaNoticia,
  ClassificacaoLinha,
  ComentarioNoticia,
  Enquete,
  EstatisticasPartida,
  FetchListaResult,
  FetchMercadoResult,
  FetchNoticiasResult,
  FetchProximoJogoResult,
  FiltrosNoticiasParams,
  GrupoMercadoTema,
  ItemMercado,
  JogadorElenco,
  JogoDetalhado,
  JogoSupabaseRow,
  MercadoStatus,
  MercadoSupabaseRow,
  Noticia,
  NoticiaSupabaseRow,
  OpcaoEnquete,
  ProximoJogo,
  TipoMidia,
  VeracidadeStatus,
  VideoSetorista,
} from '../types/vasco';

const CHAVE_GUARDADOS_STORAGE = 'radar_cruzmaltino_guardados_v1';
const CHAVE_TOKEN_VOTO_STORAGE = 'radar_cruzmaltino_voto_token_v1';

function normalizarMercadoStatus(valor: string | null): MercadoStatus {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto === 'fechados') return 'Fechados';
  if (texto.includes('negocia')) return 'Em Negociação';
  if (texto.includes('sondagem') || texto.includes('sondagens')) return 'Sondagens';
  if (texto.includes('saída') || texto.includes('saida')) return 'Saídas';
  return 'Sondagens';
}

function formatarDataHoraJogo(
  dataHoraIso: string,
  dataFormatadaCol: string | null,
  horarioCol: string | null
): { dataFormatada: string; horario: string } {
  const dt = new Date(dataHoraIso);
  if (Number.isNaN(dt.getTime())) {
    return {
      dataFormatada: dataFormatadaCol?.trim() || 'Data a definir',
      horario: horarioCol?.trim() || '--:--',
    };
  }

  const dataFormatada =
    dataFormatadaCol?.trim() ||
    dt.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  const horario =
    horarioCol?.trim() ||
    dt.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return { dataFormatada, horario };
}

function normalizarStatus(valor: string | null): VeracidadeStatus {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto === 'oficial') return 'Oficial';
  if (texto === 'apuração' || texto === 'apuracao') return 'Apuração';
  return 'Especulação';
}

function normalizarCategoria(
  valor: string | null
): Exclude<CategoriaNoticia, 'Todas'> {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto.includes('mercado')) return 'Mercado da Bola';
  if (texto.includes('profissional') || texto.includes('futebol'))
    return 'Futebol Profissional';
  if (texto.includes('saf') || texto.includes('bastidor')) return 'Bastidores & SAF';
  if (texto.includes('januário') || texto.includes('januario')) return 'São Januário';
  if (texto.includes('base') || texto.includes('sub-')) return 'Base';
  if (texto.includes('feminino')) return 'Feminino';
  if (texto.includes('vídeo') || texto.includes('video')) return 'Vídeos';
  return 'Futebol Profissional';
}

function normalizarTipoMidia(valor: string | null): TipoMidia {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto === 'vídeo' || texto === 'video') return 'Vídeo';
  return 'Artigo';
}

function erroTabelaOuColunaAusente(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? '').toLowerCase();
  return (
    err.code === '42P01' ||
    err.code === '42703' ||
    err.code === 'PGRST204' ||
    err.code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

export function formatarDataHoraCurta(publicadoEm: string | null): string {
  if (!publicadoEm) return '--/-- · --:--';
  const data = new Date(publicadoEm);
  if (Number.isNaN(data.getTime())) return '--/-- · --:--';

  const diaMes = data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
  const horaMin = data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${diaMes} · ${horaMin}`;
}

export function formatarTempoRelativo(publicadoEm: string | null): string {
  if (!publicadoEm) return 'agora';
  const data = new Date(publicadoEm);
  if (Number.isNaN(data.getTime())) return 'recente';

  const diffMs = Date.now() - data.getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));

  if (diffMin < 2) return 'agora';
  if (diffMin < 60) return `há ${diffMin} min`;

  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `há ${diffHoras} h`;

  const diffDias = Math.floor(diffHoras / 24);
  if (diffDias === 1) return 'ontem';
  if (diffDias < 7) return `há ${diffDias} dias`;

  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function validarImagemUrlPublica(rawUrl?: string | null): string | undefined {
  const texto = rawUrl?.trim();
  if (!texto) return undefined;
  try {
    const u = new URL(texto);
    if (u.protocol === 'https:') {
      return u.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function construirSrcSetSePossivel(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const u = new URL(rawUrl);
    if (
      (u.hostname === 'i.ytimg.com' || u.hostname === 'img.youtube.com') &&
      u.pathname.startsWith('/vi/')
    ) {
      const partes = u.pathname.split('/').filter(Boolean);
      const videoId = partes[1];
      if (videoId) {
        return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg 320w, https://i.ytimg.com/vi/${videoId}/hqdefault.jpg 480w`;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function mapSupabaseRowToNoticia(row: NoticiaSupabaseRow): Noticia {
  const categoria = normalizarCategoria(row.categoria);
  const status = normalizarStatus(row.status);
  const tipoMidia = normalizarTipoMidia(row.tipo_midia);
  const resumoTexto =
    row.resumo?.trim() || 'Confira os detalhes completos na fonte original.';
  const fonteTexto = row.nome_fonte?.trim() || 'Fonte Externa';
  const publicado = row.publicado_em ?? new Date().toISOString();
  const imagemUrl = validarImagemUrlPublica(row.imagem_url);
  const creditoImagem = imagemUrl
    ? row.credito_imagem?.trim() || fonteTexto
    : undefined;

  return {
    id: String(row.id),
    titulo: row.titulo_limpo?.trim() || 'Atualização sobre o Vasco da Gama',
    resumo: resumoTexto,
    conteudoCompleto: [resumoTexto],
    categoria,
    status,
    tipoMidia,
    fonte: fonteTexto,
    urlFonte: row.url_fonte?.trim() || 'https://vasco.com.br/',
    publicadoEm: publicado,
    tempoRelativo: formatarTempoRelativo(publicado),
    dataHoraFormatada: formatarDataHoraCurta(publicado),
    imagemUrl,
    creditoImagem,
    relevancia: typeof row.relevancia === 'number' ? row.relevancia : 0,
    tags: [categoria, fonteTexto],
  };
}

export function atribuirDestaquesHero(noticias: Noticia[]): Noticia[] {
  if (noticias.length === 0) return noticias;

  const ordenadasParaHero = [...noticias].sort(
    (a, b) => (b.relevancia ?? 0) - (a.relevancia ?? 0)
  );

  const principalId = ordenadasParaHero[0]?.id;
  const sec1Id = ordenadasParaHero[1]?.id;
  const sec2Id = ordenadasParaHero[2]?.id;

  return noticias.map((item) => {
    const base: Noticia = {
      ...item,
      destaqueHero: undefined,
      tempoRelativo: formatarTempoRelativo(item.publicadoEm),
      dataHoraFormatada: formatarDataHoraCurta(item.publicadoEm),
    };
    if (item.id === principalId) {
      return {
        ...base,
        destaqueHero: 'principal',
        imagemMedia: item.imagemUrl ? undefined : (item.imagemMedia ?? HERO_TREINO_MEDIA),
        imagemUrl: item.imagemUrl ?? HERO_TREINO_MEDIA.fallbackSrc,
      };
    }
    if (item.id === sec1Id) {
      return {
        ...base,
        destaqueHero: 'secundaria-1',
      };
    }
    if (item.id === sec2Id) {
      return {
        ...base,
        destaqueHero: 'secundaria-2',
        imagemMedia: item.imagemUrl ? undefined : (item.imagemMedia ?? HERO_BASE_MEDIA),
        imagemUrl: item.imagemUrl ?? HERO_BASE_MEDIA.fallbackSrc,
      };
    }
    return base;
  });
}

export function filtrarNoticiasLocalmente(
  noticias: Noticia[],
  params?: FiltrosNoticiasParams
): Noticia[] {
  let resultado = [...noticias];

  if (params?.apenasOficial) {
    resultado = resultado.filter(
      (item) => item.status === 'Oficial' || item.status === 'Apuração'
    );
  }

  if (params?.status && params.status !== 'Todos') {
    resultado = resultado.filter((item) => item.status === params.status);
  }

  if (params?.tipoMidia && params.tipoMidia !== 'Todos') {
    resultado = resultado.filter((item) => item.tipoMidia === params.tipoMidia);
  }

  if (params?.categoria && params.categoria !== 'Todas') {
    if (params.categoria === 'Vídeos') {
      resultado = resultado.filter(
        (item) => item.categoria === 'Vídeos' || item.tipoMidia === 'Vídeo'
      );
    } else {
      resultado = resultado.filter((item) => item.categoria === params.categoria);
    }
  }

  if (params?.busca && params.busca.trim().length > 0) {
    const termo = params.busca.trim().toLowerCase();
    resultado = resultado.filter(
      (item) =>
        item.titulo.toLowerCase().includes(termo) ||
        item.resumo.toLowerCase().includes(termo) ||
        item.fonte.toLowerCase().includes(termo) ||
        item.categoria.toLowerCase().includes(termo) ||
        item.tags.some((tag) => tag.toLowerCase().includes(termo))
    );
  }

  return resultado;
}

const STOPWORDS_MERCADO = new Set([
  'vasco',
  'gama',
  'sobre',
  'com',
  'para',
  'pelo',
  'pela',
  'entre',
  'apos',
  'após',
  'novo',
  'nova',
  'pode',
  'deve',
  'avanca',
  'avança',
  'negocia',
  'negociacao',
  'negociação',
  'sondagem',
  'mercado',
  'bola',
  'clube',
  'jogador',
  'atacante',
  'meia',
  'zagueiro',
  'lateral',
  'goleiro',
  'tecnico',
  'técnico',
  'contrato',
  'renovacao',
  'renovação',
  'oficial',
  'anuncia',
  'interesse',
  'proposta',
  'janela',
  'temporada',
  'brasil',
  'brasileiro',
  'janeiro',
  'carioca',
]);

function extrairTemaMercado(titulo: string, nomesConhecidos: string[]): string {
  const tituloLower = titulo.toLowerCase();
  for (const nome of nomesConhecidos) {
    const nomeLimpo = nome.trim();
    if (nomeLimpo.length >= 3 && tituloLower.includes(nomeLimpo.toLowerCase())) {
      return nomeLimpo;
    }
  }

  // Buscar nomes próprios com inicial maiúscula (ex: Cuiabano, Philippe Coutinho, Léo Jardim)
  const matchesNomes = titulo.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,}(?:\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,})?/g) ?? [];
  for (const candidato of matchesNomes) {
    const normalizado = candidato
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!STOPWORDS_MERCADO.has(normalizado) && !normalizado.includes('vasco')) {
      return candidato;
    }
  }

  return 'Outras movimentações';
}

function prioridadeStatus(status: VeracidadeStatus): number {
  if (status === 'Oficial') return 3;
  if (status === 'Apuração') return 2;
  return 1;
}

export function agruparNoticiasMercadoPorTema(
  noticias: Noticia[],
  jogadoresMercado: ItemMercado[] = []
): GrupoMercadoTema[] {
  const nomesConhecidos = jogadoresMercado.map((item) => item.jogador);
  const mapa = new Map<string, Noticia[]>();

  for (const noticia of noticias) {
    const tema = extrairTemaMercado(noticia.titulo, nomesConhecidos);
    const lista = mapa.get(tema) ?? [];
    lista.push(noticia);
    mapa.set(tema, lista);
  }

  return Array.from(mapa.entries())
    .map(([tema, lista]) => {
      const ordenadas = [...lista].sort(
        (a, b) =>
          new Date(b.publicadoEm).getTime() - new Date(a.publicadoEm).getTime()
      );
      const statusDominante = ordenadas.reduce<VeracidadeStatus>((melhor, item) => {
        return prioridadeStatus(item.status) > prioridadeStatus(melhor)
          ? item.status
          : melhor;
      }, 'Especulação');

      return {
        tema,
        statusDominante,
        noticias: ordenadas,
      };
    })
    .sort((a, b) => {
      if (b.noticias.length !== a.noticias.length) {
        return b.noticias.length - a.noticias.length;
      }
      return (
        new Date(b.noticias[0].publicadoEm).getTime() -
        new Date(a.noticias[0].publicadoEm).getTime()
      );
    });
}

export function carregarGuardadosStorage(): Noticia[] {
  if (typeof window === 'undefined') return [];
  try {
    const bruto = window.localStorage.getItem(CHAVE_GUARDADOS_STORAGE);
    if (!bruto) return [];
    const parsed = JSON.parse(bruto);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Noticia =>
        Boolean(item && typeof item.id === 'string' && typeof item.titulo === 'string')
    );
  } catch {
    return [];
  }
}

export function salvarGuardadosStorage(noticias: Noticia[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHAVE_GUARDADOS_STORAGE, JSON.stringify(noticias.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function obterOuCriarTokenVoto(): string {
  if (typeof window === 'undefined') return 'anon-session';
  try {
    const existente = window.localStorage.getItem(CHAVE_TOKEN_VOTO_STORAGE);
    if (existente && existente.length >= 8) return existente;
    const novo =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `voto-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CHAVE_TOKEN_VOTO_STORAGE, novo);
    return novo;
  } catch {
    return `voto-${Date.now()}`;
  }
}

/**
 * Busca notícias reais diretamente da tabela "noticias" no Supabase,
 * ordenadas por "publicado_em" (mais recentes primeiro).
 */
export async function fetchNoticias(
  params?: FiltrosNoticiasParams
): Promise<FetchNoticiasResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      noticias: [],
      configuracaoPendente: true,
      erro: 'Defina a variável de ambiente VITE_SUPABASE_ANON_KEY com sua publishable/anon key do Supabase para carregar as notícias em tempo real.',
    };
  }

  try {
    const primeiraConsulta = await supabase
      .from('noticias')
      .select(
        'id, titulo_limpo, resumo, url_fonte, nome_fonte, tipo_midia, categoria, status, relevancia, publicado_em, imagem_url, credito_imagem'
      )
      .order('publicado_em', { ascending: false })
      .limit(60);

    let rows: NoticiaSupabaseRow[] =
      (primeiraConsulta.data as NoticiaSupabaseRow[] | null) ?? [];
    let queryError = primeiraConsulta.error;

    if (
      queryError &&
      (queryError.code === '42703' ||
        queryError.code === 'PGRST204' ||
        queryError.message.includes('imagem_url') ||
        queryError.message.includes('credito_imagem'))
    ) {
      const consultaBase = await supabase
        .from('noticias')
        .select(
          'id, titulo_limpo, resumo, url_fonte, nome_fonte, tipo_midia, categoria, status, relevancia, publicado_em'
        )
        .order('publicado_em', { ascending: false })
        .limit(60);
      rows = (consultaBase.data as NoticiaSupabaseRow[] | null) ?? [];
      queryError = consultaBase.error;
    }

    if (queryError) {
      return {
        noticias: [],
        erro: `Não foi possível consultar a tabela "noticias" no Supabase: ${queryError.message}`,
      };
    }

    const mapeadas = rows.map(mapSupabaseRowToNoticia);
    const comHero = atribuirDestaquesHero(mapeadas);

    return {
      noticias: filtrarNoticiasLocalmente(comHero, params),
    };
  } catch (err) {
    return {
      noticias: [],
      erro:
        err instanceof Error
          ? `Erro de conexão com o Supabase: ${err.message}`
          : 'Erro inesperado ao conectar ao Supabase.',
    };
  }
}

export interface RealtimeNoticiasCallbacks {
  onInsert: (noticia: Noticia) => void;
  onUpdate?: (noticia: Noticia) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (conectado: boolean) => void;
}

export function subscribeNoticiasRealtime(
  callbacks: RealtimeNoticiasCallbacks
): () => void {
  if (!isSupabaseConfigured() || !supabase) {
    callbacks.onStatusChange?.(false);
    return () => {};
  }

  const channel = supabase
    .channel('radar-cruzmaltino-noticias')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'noticias' },
      (payload) => {
        if (payload.new) {
          callbacks.onInsert(
            mapSupabaseRowToNoticia(payload.new as NoticiaSupabaseRow)
          );
        }
      }
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'noticias' },
      (payload) => {
        if (payload.new) {
          callbacks.onUpdate?.(
            mapSupabaseRowToNoticia(payload.new as NoticiaSupabaseRow)
          );
        }
      }
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'noticias' },
      (payload) => {
        const oldRow = payload.old as { id?: string | number } | null;
        if (oldRow?.id !== undefined) {
          callbacks.onDelete?.(String(oldRow.id));
        }
      }
    )
    .subscribe((status) => {
      callbacks.onStatusChange?.(status === 'SUBSCRIBED');
    });

  return () => {
    void supabase?.removeChannel(channel);
  };
}

export function extrairVideosDasNoticias(noticias: Noticia[]): VideoSetorista[] {
  return noticias
    .filter((n) => n.tipoMidia === 'Vídeo' || n.categoria === 'Vídeos')
    .slice(0, 5)
    .map((n) => ({
      id: n.id,
      titulo: n.titulo,
      canal: n.fonte,
      duracao: n.duracaoVideo ?? 'Vídeo',
      publicadoHa: n.tempoRelativo,
      url: n.urlFonte,
      resumo: n.resumo,
    }));
}

export async function fetchMercadoBola(): Promise<FetchMercadoResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar o Radar do Mercado da Bola.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('mercado_bola')
      .select(
        'id, jogador, posicao, idade, status, resumo, clube_relacionado, atualizado_em'
      )
      .eq('ativo', true)
      .order('ordem', { ascending: true })
      .order('atualizado_em', { ascending: false })
      .limit(40);

    if (error) {
      return {
        itens: [],
        erro: `Não foi possível consultar a tabela "mercado_bola": ${error.message}`,
      };
    }

    const itens: ItemMercado[] = ((data as MercadoSupabaseRow[]) ?? []).map(
      (row) => ({
        id: String(row.id),
        jogador: row.jogador?.trim() || 'Jogador sem nome',
        posicao: row.posicao?.trim() || 'POS',
        idade: typeof row.idade === 'number' ? row.idade : null,
        status: normalizarMercadoStatus(row.status),
        resumo: row.resumo?.trim() || 'Sem detalhes adicionais.',
        clubeRelacionado: row.clube_relacionado?.trim() || '',
        atualizadoEm: formatarTempoRelativo(row.atualizado_em),
      })
    );

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro:
        err instanceof Error
          ? `Erro ao carregar mercado da bola: ${err.message}`
          : 'Erro inesperado ao carregar mercado da bola.',
    };
  }
}

export async function fetchProximoJogo(): Promise<FetchProximoJogoResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      jogo: null,
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar o próximo jogo do Vasco.',
    };
  }

  try {
    const limiteRecenteIso = new Date(
      Date.now() - 3 * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await supabase
      .from('jogos')
      .select(
        'id, competicao, rodada, mandante, visitante, vasco_mandante, data_hora, data_formatada, horario, estadio, transmissao, status'
      )
      .in('status', ['ao_vivo', 'agendado'])
      .gte('data_hora', limiteRecenteIso)
      .order('data_hora', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      return {
        jogo: null,
        erro: `Não foi possível consultar a tabela "jogos": ${error.message}`,
      };
    }

    if (!data) {
      return { jogo: null };
    }

    const row = data as JogoSupabaseRow;
    const { dataFormatada, horario } = formatarDataHoraJogo(
      row.data_hora,
      row.data_formatada,
      row.horario
    );

    const statusJogo: ProximoJogo['status'] =
      row.status === 'ao_vivo' ||
      row.status === 'encerrado' ||
      row.status === 'adiado'
        ? row.status
        : 'agendado';

    return {
      jogo: {
        id: String(row.id),
        competicao: row.competicao?.trim() || 'Competição a confirmar',
        rodada: row.rodada?.trim() || 'Próxima partida',
        mandante: row.mandante?.trim() || 'Mandante',
        visitante: row.visitante?.trim() || 'Visitante',
        vascoMandante: row.vasco_mandante ?? true,
        dataFormatada,
        horario,
        estadio: row.estadio?.trim() || 'Estádio a definir',
        transmissao: row.transmissao?.trim() || 'A confirmar',
        status: statusJogo,
      },
    };
  } catch (err) {
    return {
      jogo: null,
      erro:
        err instanceof Error
          ? `Erro ao carregar próximo jogo: ${err.message}`
          : 'Erro inesperado ao carregar próximo jogo.',
    };
  }
}

export async function fetchJogosPainel(): Promise<FetchListaResult<JogoDetalhado>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar jogos ao vivo, resultados e calendário.',
    };
  }

  try {
    const primeira = await supabase
      .from('jogos')
      .select(
        'id, competicao, rodada, mandante, visitante, vasco_mandante, data_hora, data_formatada, horario, estadio, transmissao, status, placar_mandante, placar_visitante, escalacao_mandante, escalacao_visitante, estatisticas, local_cidade'
      )
      .order('data_hora', { ascending: false })
      .limit(30);

    let rows: JogoSupabaseRow[] = (primeira.data as JogoSupabaseRow[] | null) ?? [];
    let queryError = primeira.error;

    if (queryError && erroTabelaOuColunaAusente(queryError)) {
      const base = await supabase
        .from('jogos')
        .select(
          'id, competicao, rodada, mandante, visitante, vasco_mandante, data_hora, data_formatada, horario, estadio, transmissao, status'
        )
        .order('data_hora', { ascending: false })
        .limit(30);
      rows = (base.data as JogoSupabaseRow[] | null) ?? [];
      queryError = base.error;
    }

    if (queryError) {
      return {
        itens: [],
        tabelaAusente: erroTabelaOuColunaAusente(queryError),
        erro: `Não foi possível carregar os jogos: ${queryError.message}`,
      };
    }

    const itens: JogoDetalhado[] = rows.map((row) => {
      const { dataFormatada, horario } = formatarDataHoraJogo(
        row.data_hora,
        row.data_formatada,
        row.horario
      );
      const statusJogo: ProximoJogo['status'] =
        row.status === 'ao_vivo' ||
        row.status === 'encerrado' ||
        row.status === 'adiado'
          ? row.status
          : 'agendado';

      return {
        id: String(row.id),
        competicao: row.competicao?.trim() || 'Competição a confirmar',
        rodada: row.rodada?.trim() || 'Partida',
        mandante: row.mandante?.trim() || 'Mandante',
        visitante: row.visitante?.trim() || 'Visitante',
        vascoMandante: row.vasco_mandante ?? true,
        dataFormatada,
        horario,
        estadio: row.estadio?.trim() || 'Estádio a definir',
        transmissao: row.transmissao?.trim() || 'A confirmar',
        status: statusJogo,
        dataHoraIso: row.data_hora,
        placarMandante: typeof row.placar_mandante === 'number' ? row.placar_mandante : null,
        placarVisitante: typeof row.placar_visitante === 'number' ? row.placar_visitante : null,
        escalacaoMandante: Array.isArray(row.escalacao_mandante)
          ? row.escalacao_mandante.map(String)
          : [],
        escalacaoVisitante: Array.isArray(row.escalacao_visitante)
          ? row.escalacao_visitante.map(String)
          : [],
        estatisticas: (row.estatisticas as EstatisticasPartida | null) ?? {},
        localCidade: row.local_cidade?.trim() || null,
      };
    });

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro: err instanceof Error ? err.message : 'Erro ao consultar jogos.',
    };
  }
}

export async function fetchClassificacao(): Promise<FetchListaResult<ClassificacaoLinha>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar a tabela de classificação.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('campeonato_classificacao')
      .select(
        'id, competicao, temporada, posicao, clube, pontos, jogos, vitorias, empates, derrotas, gols_pro, gols_contra, saldo_gols'
      )
      .order('posicao', { ascending: true })
      .limit(40);

    if (error) {
      return {
        itens: [],
        tabelaAusente: erroTabelaOuColunaAusente(error),
        erro: erroTabelaOuColunaAusente(error)
          ? 'A tabela "campeonato_classificacao" ainda não foi criada no Supabase (aplique a migration 0004).'
          : error.message,
      };
    }

    const itens: ClassificacaoLinha[] = (data ?? []).map((row) => ({
      id: String(row.id),
      competicao: String(row.competicao ?? 'Campeonato Brasileiro'),
      temporada: String(row.temporada ?? '2027'),
      posicao: Number(row.posicao ?? 0),
      clube: String(row.clube ?? ''),
      pontos: Number(row.pontos ?? 0),
      jogos: Number(row.jogos ?? 0),
      vitorias: Number(row.vitorias ?? 0),
      empates: Number(row.empates ?? 0),
      derrotas: Number(row.derrotas ?? 0),
      golsPro: Number(row.gols_pro ?? 0),
      golsContra: Number(row.gols_contra ?? 0),
      saldoGols: Number(row.saldo_gols ?? 0),
    }));

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro: err instanceof Error ? err.message : 'Erro ao consultar classificação.',
    };
  }
}

export async function fetchElenco(): Promise<FetchListaResult<JogadorElenco>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar o elenco do Vasco.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('elenco')
      .select(
        'id, nome, numero_camisa, posicao, idade, foto_url, eh_comissao, cargo, jogos, gols, assistencias, ordem'
      )
      .eq('ativo', true)
      .order('eh_comissao', { ascending: true })
      .order('ordem', { ascending: true })
      .order('nome', { ascending: true })
      .limit(80);

    if (error) {
      return {
        itens: [],
        tabelaAusente: erroTabelaOuColunaAusente(error),
        erro: erroTabelaOuColunaAusente(error)
          ? 'A tabela "elenco" ainda não foi criada no Supabase (aplique a migration 0004).'
          : error.message,
      };
    }

    const itens: JogadorElenco[] = (data ?? []).map((row) => ({
      id: String(row.id),
      nome: String(row.nome ?? ''),
      numeroCamisa: typeof row.numero_camisa === 'number' ? row.numero_camisa : null,
      posicao: String(row.posicao ?? 'MEI'),
      idade: typeof row.idade === 'number' ? row.idade : null,
      fotoUrl: validarImagemUrlPublica(row.foto_url as string | null),
      ehComissao: Boolean(row.eh_comissao),
      cargo: row.cargo ? String(row.cargo) : undefined,
      jogos: Number(row.jogos ?? 0),
      gols: Number(row.gols ?? 0),
      assistencias: Number(row.assistencias ?? 0),
      ordem: Number(row.ordem ?? 100),
    }));

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro: err instanceof Error ? err.message : 'Erro ao consultar elenco.',
    };
  }
}

export async function fetchEnquetes(): Promise<FetchListaResult<Enquete>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para carregar as enquetes e votação de Craque do Jogo.',
    };
  }

  try {
    const [{ data: enquetesData, error: enquetesError }, { data: votosData }] =
      await Promise.all([
        supabase
          .from('enquetes')
          .select('id, titulo, descricao, tipo, opcoes, encerrada, criada_em')
          .order('criada_em', { ascending: false })
          .limit(20),
        supabase
          .from('enquete_votos')
          .select('enquete_id, opcao_id')
          .limit(5000),
      ]);

    if (enquetesError) {
      return {
        itens: [],
        tabelaAusente: erroTabelaOuColunaAusente(enquetesError),
        erro: erroTabelaOuColunaAusente(enquetesError)
          ? 'As tabelas "enquetes" e "enquete_votos" ainda não foram criadas no Supabase (aplique a migration 0004).'
          : enquetesError.message,
      };
    }

    const contagemPorEnquete = new Map<string, Map<string, number>>();
    for (const voto of votosData ?? []) {
      const enqId = String(voto.enquete_id);
      const opcId = String(voto.opcao_id);
      const mapaOpcoes = contagemPorEnquete.get(enqId) ?? new Map<string, number>();
      mapaOpcoes.set(opcId, (mapaOpcoes.get(opcId) ?? 0) + 1);
      contagemPorEnquete.set(enqId, mapaOpcoes);
    }

    const itens: Enquete[] = (enquetesData ?? []).map((row) => {
      const id = String(row.id);
      const mapaVotos = contagemPorEnquete.get(id) ?? new Map<string, number>();
      const opcoesBrutas = Array.isArray(row.opcoes) ? row.opcoes : [];

      const opcoes: OpcaoEnquete[] = opcoesBrutas.map((item, index) => {
        const obj =
          typeof item === 'object' && item !== null
            ? (item as { id?: string; label?: string })
            : { id: `op-${index}`, label: String(item) };
        const opcId = String(obj.id ?? `op-${index}`);
        return {
          id: opcId,
          label: String(obj.label ?? `Opção ${index + 1}`),
          votos: mapaVotos.get(opcId) ?? 0,
        };
      });

      const totalVotos = opcoes.reduce((acc, o) => acc + o.votos, 0);

      return {
        id,
        titulo: String(row.titulo ?? ''),
        descricao: String(row.descricao ?? ''),
        tipo: row.tipo === 'craque_jogo' ? 'craque_jogo' : 'enquete',
        opcoes,
        totalVotos,
        encerrada: Boolean(row.encerrada),
        criadaEm: String(row.criada_em ?? ''),
      };
    });

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro: err instanceof Error ? err.message : 'Erro ao consultar enquetes.',
    };
  }
}

export async function registrarVotoEnquete(
  enqueteId: string,
  opcaoId: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, erro: 'Supabase não configurado.' };
  }

  const token = obterOuCriarTokenVoto();
  const { error } = await supabase.from('enquete_votos').insert({
    enquete_id: enqueteId,
    opcao_id: opcaoId,
    voto_token: token,
  });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, erro: 'Você já registrou seu voto nesta enquete neste navegador.' };
    }
    return { ok: false, erro: error.message };
  }

  return { ok: true };
}

export async function fetchComentariosNoticia(
  noticiaId: string
): Promise<FetchListaResult<ComentarioNoticia>> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      itens: [],
      configuracaoPendente: true,
      erro: 'Configure VITE_SUPABASE_ANON_KEY para habilitar comentários da torcida.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('noticia_comentarios')
      .select('id, noticia_id, autor_nome, conteudo, criado_em')
      .eq('noticia_id', noticiaId)
      .eq('aprovado', true)
      .order('criado_em', { ascending: false })
      .limit(50);

    if (error) {
      return {
        itens: [],
        tabelaAusente: erroTabelaOuColunaAusente(error),
        erro: erroTabelaOuColunaAusente(error)
          ? 'A tabela "noticia_comentarios" ainda não foi criada no Supabase (aplique a migration 0004).'
          : error.message,
      };
    }

    const itens: ComentarioNoticia[] = (data ?? []).map((row) => ({
      id: String(row.id),
      noticiaId: String(row.noticia_id),
      autorNome: String(row.autor_nome ?? 'Torcedor'),
      conteudo: String(row.conteudo ?? ''),
      criadoEm: String(row.criado_em ?? ''),
      tempoRelativo: formatarTempoRelativo(row.criado_em as string | null),
    }));

    return { itens };
  } catch (err) {
    return {
      itens: [],
      erro: err instanceof Error ? err.message : 'Erro ao carregar comentários.',
    };
  }
}

export async function publicarComentarioNoticia(
  noticiaId: string,
  autorNome: string,
  conteudo: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, erro: 'Supabase não configurado.' };
  }

  const autor = autorNome.trim();
  const texto = conteudo.trim();
  if (autor.length < 2 || autor.length > 48) {
    return { ok: false, erro: 'Informe seu nome ou apelido (2 a 48 caracteres).' };
  }
  if (texto.length < 3 || texto.length > 600) {
    return { ok: false, erro: 'Escreva um comentário entre 3 e 600 caracteres.' };
  }

  const { error } = await supabase.from('noticia_comentarios').insert({
    noticia_id: noticiaId,
    autor_nome: autor,
    conteudo: texto,
    aprovado: true,
  });

  if (error) {
    return { ok: false, erro: error.message };
  }

  return { ok: true };
}

// ---------- Painel Administrativo (Supabase Auth + CRUD) ----------

export async function getSessaoAdmin(): Promise<{ email: string | null }> {
  if (!isSupabaseConfigured() || !supabase) return { email: null };
  const { data } = await supabase.auth.getSession();
  return { email: data.session?.user?.email ?? null };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; email?: string; erro?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, erro: 'VITE_SUPABASE_ANON_KEY não configurada.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return { ok: false, erro: error.message };
  }
  return { ok: true, email: data.user?.email ?? email.trim() };
}

export async function logoutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export interface NoticiaAdminPayload {
  id?: string;
  titulo_limpo: string;
  resumo: string;
  url_fonte: string;
  nome_fonte: string;
  tipo_midia: 'artigo' | 'video';
  categoria: string;
  status: VeracidadeStatus;
  relevancia: number;
  imagem_url?: string | null;
  credito_imagem?: string | null;
}

export async function salvarNoticiaAdmin(
  payload: NoticiaAdminPayload
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const registro = {
    titulo_limpo: payload.titulo_limpo.trim(),
    resumo: payload.resumo.trim(),
    url_fonte: payload.url_fonte.trim(),
    nome_fonte: payload.nome_fonte.trim(),
    tipo_midia: payload.tipo_midia,
    categoria: payload.categoria,
    status: payload.status,
    relevancia: payload.relevancia,
    imagem_url: payload.imagem_url?.trim() || null,
    credito_imagem: payload.credito_imagem?.trim() || null,
  };

  if (payload.id) {
    const { error } = await supabase
      .from('noticias')
      .update(registro)
      .eq('id', payload.id);
    if (error) return { ok: false, erro: error.message };
    return { ok: true };
  }

  const { error } = await supabase.from('noticias').insert({
    ...registro,
    publicado_em: new Date().toISOString(),
  });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export async function excluirNoticiaAdmin(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('noticias').delete().eq('id', id);
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export interface JogadorAdminPayload {
  nome: string;
  numero_camisa: number | null;
  posicao: string;
  idade: number | null;
  foto_url?: string | null;
  eh_comissao: boolean;
  cargo?: string | null;
  jogos: number;
  gols: number;
  assistencias: number;
}

export async function salvarJogadorAdmin(
  payload: JogadorAdminPayload
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('elenco').insert({
    ...payload,
    foto_url: payload.foto_url?.trim() || null,
    cargo: payload.cargo?.trim() || null,
    ativo: true,
  });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export async function excluirJogadorAdmin(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('elenco').delete().eq('id', id);
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export interface EnqueteAdminPayload {
  titulo: string;
  descricao: string;
  tipo: 'enquete' | 'craque_jogo';
  opcoes: { id: string; label: string }[];
}

export async function salvarEnqueteAdmin(
  payload: EnqueteAdminPayload
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('enquetes').insert({
    titulo: payload.titulo.trim(),
    descricao: payload.descricao.trim(),
    tipo: payload.tipo,
    opcoes: payload.opcoes,
    encerrada: false,
  });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export interface MercadoAdminPayload {
  jogador: string;
  posicao: string;
  idade: number | null;
  status: MercadoStatus;
  resumo: string;
  clube_relacionado: string;
}

export async function salvarMercadoAdmin(
  payload: MercadoAdminPayload
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('mercado_bola').insert({
    ...payload,
    ativo: true,
  });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}

export async function excluirMercadoAdmin(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: 'Supabase não configurado.' };
  const { error } = await supabase.from('mercado_bola').delete().eq('id', id);
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}
