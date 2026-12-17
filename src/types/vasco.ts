import type { ResponsiveImageAsset } from '../assets/heroMedia';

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

export type SecaoPortal =
  | 'noticias'
  | 'mercado'
  | 'futebol'
  | 'elenco'
  | 'torcida'
  | 'admin';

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
  dataHoraFormatada?: string;
  destaqueHero?: 'principal' | 'secundaria-1' | 'secundaria-2';
  imagemUrl?: string;
  creditoImagem?: string;
  imagemMedia?: ResponsiveImageAsset;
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
  imagem_url?: string | null;
  credito_imagem?: string | null;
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
  idade: number | null;
  status: MercadoStatus;
  resumo: string;
  clubeRelacionado: string;
  atualizadoEm: string;
}

export interface MercadoSupabaseRow {
  id: string | number;
  jogador: string;
  posicao: string | null;
  idade: number | null;
  status: string | null;
  resumo: string | null;
  clube_relacionado: string | null;
  atualizado_em: string | null;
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
  status?: 'agendado' | 'ao_vivo' | 'encerrado' | 'adiado';
}

export interface EstatisticasPartida {
  posseMandante?: number;
  posseVisitante?: number;
  finalizacoesMandante?: number;
  finalizacoesVisitante?: number;
  noAlvoMandante?: number;
  noAlvoVisitante?: number;
  escanteiosMandante?: number;
  escanteiosVisitante?: number;
}

export interface JogoDetalhado extends ProximoJogo {
  dataHoraIso: string;
  placarMandante: number | null;
  placarVisitante: number | null;
  escalacaoMandante: string[];
  escalacaoVisitante: string[];
  estatisticas: EstatisticasPartida;
  localCidade: string | null;
}

export interface JogoSupabaseRow {
  id: string | number;
  competicao: string;
  rodada: string | null;
  mandante: string;
  visitante: string;
  vasco_mandante: boolean | null;
  data_hora: string;
  data_formatada: string | null;
  horario: string | null;
  estadio: string | null;
  transmissao: string | null;
  status: string | null;
  placar_mandante?: number | null;
  placar_visitante?: number | null;
  escalacao_mandante?: string[] | null;
  escalacao_visitante?: string[] | null;
  estatisticas?: EstatisticasPartida | null;
  local_cidade?: string | null;
}

export interface ClassificacaoLinha {
  id: string;
  competicao: string;
  temporada: string;
  posicao: number;
  clube: string;
  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  golsPro: number;
  golsContra: number;
  saldoGols: number;
}

export interface JogadorElenco {
  id: string;
  nome: string;
  numeroCamisa: number | null;
  posicao: string;
  idade: number | null;
  fotoUrl?: string;
  ehComissao: boolean;
  cargo?: string;
  jogos: number;
  gols: number;
  assistencias: number;
  ordem: number;
}

export interface OpcaoEnquete {
  id: string;
  label: string;
  votos: number;
}

export interface Enquete {
  id: string;
  titulo: string;
  descricao: string;
  tipo: 'enquete' | 'craque_jogo';
  opcoes: OpcaoEnquete[];
  totalVotos: number;
  encerrada: boolean;
  criadaEm: string;
}

export interface ComentarioNoticia {
  id: string;
  noticiaId: string;
  autorNome: string;
  conteudo: string;
  criadoEm: string;
  tempoRelativo: string;
}

export interface GrupoMercadoTema {
  tema: string;
  statusDominante: VeracidadeStatus;
  noticias: Noticia[];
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

export interface FetchMercadoResult {
  itens: ItemMercado[];
  erro?: string;
  configuracaoPendente?: boolean;
}

export interface FetchProximoJogoResult {
  jogo: ProximoJogo | null;
  erro?: string;
  configuracaoPendente?: boolean;
}

export interface FetchListaResult<T> {
  itens: T[];
  erro?: string;
  configuracaoPendente?: boolean;
  tabelaAusente?: boolean;
}
