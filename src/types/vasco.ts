export type VeracidadeStatus = 'Oficial' | 'Apuração' | 'Especulação';

export type CategoriaNoticia =
  | 'Todas'
  | 'Mercado da Bola'
  | 'Futebol Profissional'
  | 'Bastidores & SAF'
  | 'São Januário'
  | 'Base'
  | 'Feminino'
  | 'Vídeos';

export type TipoMidia = 'Artigo' | 'Vídeo';

export interface Noticia {
  id: string;
  titulo: string;
  resumo: string;
  conteudoCompleto: string[];
  categoria: Exclude<CategoriaNoticia, 'Todas'>;
  status: VeracidadeStatus;
  tipoMidia: TipoMidia;
  fonte: string;
  urlFonte: string;
  publicadoEm: string;
  tempoRelativo: string;
  destaqueHero?: 'principal' | 'secundaria-1' | 'secundaria-2';
  imagemUrl?: string;
  visualFallback?: 'estadio' | 'mercado' | 'base' | 'feminino' | 'saf' | 'video';
  autor?: string;
  duracaoVideo?: string;
  relevancia?: number;
  tags: string[];
}

export interface NoticiaSupabaseRow {
  id: string | number;
  titulo_limpo: string;
  resumo: string | null;
  url_fonte: string | null;
  nome_fonte: string | null;
  tipo_midia: string | null;
  categoria: string | null;
  status: string | null;
  relevancia: number | null;
  publicado_em: string | null;
}

export type MercadoStatus =
  | 'Fechados'
  | 'Em Negociação'
  | 'Sondagens'
  | 'Saídas';

export interface ItemMercado {
  id: string;
  jogador: string;
  posicao: string;
  idade: number;
  status: MercadoStatus;
  resumo: string;
  clubeRelacionado: string;
  atualizadoEm: string;
}

export interface ProximoJogo {
  id: string;
  competicao: string;
  rodada: string;
  mandante: string;
  visitante: string;
  vascoMandante: boolean;
  dataFormatada: string;
  horario: string;
  estadio: string;
  transmissao: string;
}

export interface VideoSetorista {
  id: string;
  titulo: string;
  canal: string;
  duracao: string;
  publicadoHa: string;
  url: string;
  resumo: string;
}

export type FiltroStatus = 'Todos' | VeracidadeStatus;
export type FiltroTipoMidia = 'Todos' | TipoMidia;

export interface FiltrosNoticiasParams {
  categoria?: CategoriaNoticia;
  status?: FiltroStatus;
  tipoMidia?: FiltroTipoMidia;
  busca?: string;
  apenasOficial?: boolean;
}

export interface FetchNoticiasResult {
  noticias: Noticia[];
  erro?: string;
  configuracaoPendente?: boolean;
}
