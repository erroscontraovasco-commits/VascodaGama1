import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  CategoriaNoticia,
  FetchNoticiasResult,
  FiltrosNoticiasParams,
  ItemMercado,
  Noticia,
  NoticiaSupabaseRow,
  ProximoJogo,
  TipoMidia,
  VeracidadeStatus,
  VideoSetorista,
} from '../types/vasco';

const HERO_PRINCIPAL_FALLBACK_IMG =
  '/src/assets/images/secondary_mercado_treino_1797371836705.jpg';
const HERO_SECUNDARIA_FALLBACK_IMG =
  '/src/assets/images/secondary_base_trofeu_1797371837422.jpg';

const MERCADO_BOLA_REFERENCIA: ItemMercado[] = [
  {
    id: 'm-01',
    jogador: 'Andrey Fernandes',
    posicao: 'MEI',
    idade: 19,
    status: 'Fechados',
    resumo: 'Promovido em definitivo ao elenco profissional de 2027 após título Sub-20.',
    clubeRelacionado: 'Vasco Sub-20',
    atualizadoEm: 'Hoje',
  },
  {
    id: 'm-02',
    jogador: 'Léo Jardim',
    posicao: 'GOL',
    idade: 31,
    status: 'Fechados',
    resumo: 'Renovação contratual estendida e validada para o novo ciclo da SAF.',
    clubeRelacionado: 'Permanência',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-03',
    jogador: 'Cuiabano',
    posicao: 'LE',
    idade: 23,
    status: 'Em Negociação',
    resumo: 'Empréstimo com opção de compra por metas em estágio avançado.',
    clubeRelacionado: 'Em negociação',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-04',
    jogador: 'Carlos Vinícius',
    posicao: 'ATA',
    idade: 31,
    status: 'Em Negociação',
    resumo: 'Conversas iniciais por pacote salarial para reforçar o comando de ataque.',
    clubeRelacionado: 'Alvo prioritário',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-05',
    jogador: 'Lucas Rodrigues',
    posicao: 'VOL/MEI',
    idade: 24,
    status: 'Sondagens',
    resumo: 'Monitorado pelo scout; clube avalia valores antes de formalizar proposta.',
    clubeRelacionado: 'Consulta preliminar',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-06',
    jogador: 'Henry Mosquera',
    posicao: 'PON',
    idade: 25,
    status: 'Sondagens',
    resumo: 'Oferecido por representantes; departamento técnico analisa relatórios.',
    clubeRelacionado: 'Oferecido',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-07',
    jogador: 'Zé Gabriel',
    posicao: 'VOL',
    idade: 27,
    status: 'Saídas',
    resumo: 'Liberado para ouvir propostas de empréstimo visando maior minutagem.',
    clubeRelacionado: 'Mercado nacional',
    atualizadoEm: 'Recente',
  },
  {
    id: 'm-08',
    jogador: 'Erick Marcus',
    posicao: 'PON',
    idade: 22,
    status: 'Saídas',
    resumo: 'Negociação encaminhada para permanência em definitivo no exterior.',
    clubeRelacionado: 'Futebol europeu',
    atualizadoEm: 'Recente',
  },
];

const PROXIMO_JOGO_REFERENCIA: ProximoJogo = {
  id: 'pj-01',
  competicao: 'Campeonato Carioca 2027',
  rodada: '1ª Rodada · Estreia',
  mandante: 'Vasco da Gama',
  visitante: 'Nova Iguaçu',
  vascoMandante: true,
  dataFormatada: 'Sáb, 16 Jan 2027',
  horario: '18:30',
  estadio: 'Estádio de São Januário',
  transmissao: 'CazéTV · Premiere',
};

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

function formatarTempoRelativo(publicadoEm: string | null): string {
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

function mapSupabaseRowToNoticia(row: NoticiaSupabaseRow): Noticia {
  const categoria = normalizarCategoria(row.categoria);
  const status = normalizarStatus(row.status);
  const tipoMidia = normalizarTipoMidia(row.tipo_midia);
  const resumoTexto =
    row.resumo?.trim() || 'Confira os detalhes completos na fonte original.';
  const fonteTexto = row.nome_fonte?.trim() || 'Fonte Externa';
  const publicado = row.publicado_em ?? new Date().toISOString();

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
    relevancia: typeof row.relevancia === 'number' ? row.relevancia : 0,
    tags: [categoria, fonteTexto],
  };
}

function atribuirDestaquesHero(noticias: Noticia[]): Noticia[] {
  if (noticias.length === 0) return noticias;

  const ordenadasParaHero = [...noticias].sort(
    (a, b) => (b.relevancia ?? 0) - (a.relevancia ?? 0)
  );

  const principalId = ordenadasParaHero[0]?.id;
  const sec1Id = ordenadasParaHero[1]?.id;
  const sec2Id = ordenadasParaHero[2]?.id;

  return noticias.map((item) => {
    if (item.id === principalId) {
      return {
        ...item,
        destaqueHero: 'principal',
        imagemUrl: item.imagemUrl ?? HERO_PRINCIPAL_FALLBACK_IMG,
      };
    }
    if (item.id === sec1Id) {
      return {
        ...item,
        destaqueHero: 'secundaria-1',
      };
    }
    if (item.id === sec2Id) {
      return {
        ...item,
        destaqueHero: 'secundaria-2',
        imagemUrl: item.imagemUrl ?? HERO_SECUNDARIA_FALLBACK_IMG,
      };
    }
    return item;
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
    const { data, error } = await supabase
      .from('noticias')
      .select(
        'id, titulo_limpo, resumo, url_fonte, nome_fonte, tipo_midia, categoria, status, relevancia, publicado_em'
      )
      .order('publicado_em', { ascending: false })
      .limit(60);

    if (error) {
      return {
        noticias: [],
        erro: `Não foi possível consultar a tabela "noticias" no Supabase: ${error.message}`,
      };
    }

    const mapeadas = ((data as NoticiaSupabaseRow[]) ?? []).map(
      mapSupabaseRowToNoticia
    );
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

export async function fetchMercadoBola(): Promise<ItemMercado[]> {
  return Promise.resolve([...MERCADO_BOLA_REFERENCIA]);
}

export async function fetchProximoJogo(): Promise<ProximoJogo> {
  return Promise.resolve({ ...PROXIMO_JOGO_REFERENCIA });
}
