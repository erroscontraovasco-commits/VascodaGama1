import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  FilterX,
  Loader2,
  Newspaper,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORIAS, CategoryFilterBar } from './components/CategoryFilterBar';
import { CruzDeMaltaIcon } from './components/CruzDeMaltaIcon';
import { Header } from './components/Header';
import { HeroGrid } from './components/HeroGrid';
import { MercadoWidget } from './components/MercadoWidget';
import { NewsCard } from './components/NewsCard';
import { ProximoJogoWidget } from './components/ProximoJogoWidget';
import { VideosSetoristasWidget } from './components/VideosSetoristasWidget';
import {
  extrairVideosDasNoticias,
  fetchMercadoBola,
  fetchNoticias,
  fetchProximoJogo,
  filtrarNoticiasLocalmente,
} from './services/noticiasService';
import {
  CategoriaNoticia,
  FiltroStatus,
  FiltroTipoMidia,
  ItemMercado,
  Noticia,
  ProximoJogo,
} from './types/vasco';

const OPCOES_STATUS: FiltroStatus[] = ['Todos', 'Oficial', 'Apuração', 'Especulação'];
const OPCOES_MIDIA: { label: string; value: FiltroTipoMidia }[] = [
  { label: 'Todos os formatos', value: 'Todos' },
  { label: 'Artigos', value: 'Artigo' },
  { label: 'Vídeos', value: 'Vídeo' },
];

export default function App() {
  const [todasNoticias, setTodasNoticias] = useState<Noticia[]>([]);
  const [mercado, setMercado] = useState<ItemMercado[]>([]);
  const [proximoJogo, setProximoJogo] = useState<ProximoJogo | null>(null);

  const [categoriaAtiva, setCategoriaAtiva] = useState<CategoriaNoticia>('Todas');
  const [statusFiltro, setStatusFiltro] = useState<FiltroStatus>('Todos');
  const [tipoMidiaFiltro, setTipoMidiaFiltro] = useState<FiltroTipoMidia>('Todos');
  const [busca, setBusca] = useState('');
  const [apenasOficial, setApenasOficial] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [configuracaoPendente, setConfiguracaoPendente] = useState(false);
  const [minutosAtualizado, setMinutosAtualizado] = useState(0);

  const carregarDadosIniciais = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    setConfiguracaoPendente(false);
    try {
      const [resultadoNoticias, itensMercado, jogo] = await Promise.all([
        fetchNoticias(),
        fetchMercadoBola(),
        fetchProximoJogo(),
      ]);

      setTodasNoticias(resultadoNoticias.noticias);
      setErroCarga(resultadoNoticias.erro ?? null);
      setConfiguracaoPendente(Boolean(resultadoNoticias.configuracaoPendente));
      setMercado(itensMercado);
      setProximoJogo(jogo);
      setMinutosAtualizado(0);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMinutosAtualizado((prev) => prev + 1);
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const noticiasFiltradas = useMemo(
    () =>
      filtrarNoticiasLocalmente(todasNoticias, {
        categoria: categoriaAtiva,
        status: statusFiltro,
        tipoMidia: tipoMidiaFiltro,
        busca,
        apenasOficial,
      }),
    [todasNoticias, categoriaAtiva, statusFiltro, tipoMidiaFiltro, busca, apenasOficial]
  );

  const videos = useMemo(
    () => extrairVideosDasNoticias(todasNoticias),
    [todasNoticias]
  );

  const handleRefresh = async () => {
    setAtualizando(true);
    setErroCarga(null);
    setConfiguracaoPendente(false);
    try {
      const resultado = await fetchNoticias();
      setTodasNoticias(resultado.noticias);
      setErroCarga(resultado.erro ?? null);
      setConfiguracaoPendente(Boolean(resultado.configuracaoPendente));
      setMinutosAtualizado(0);
    } finally {
      window.setTimeout(() => setAtualizando(false), 350);
    }
  };

  // Calcula contadores das categorias respeitando filtros de status, mídia e busca
  const contadoresCategoria = useMemo(() => {
    const base = filtrarNoticiasLocalmente(todasNoticias, {
      status: statusFiltro,
      tipoMidia: tipoMidiaFiltro,
      busca,
      apenasOficial,
    });

    const mapa = {} as Record<CategoriaNoticia, number>;
    for (const cat of CATEGORIAS) {
      if (cat === 'Todas') {
        mapa[cat] = base.length;
      } else if (cat === 'Vídeos') {
        mapa[cat] = base.filter(
          (n) => n.categoria === 'Vídeos' || n.tipoMidia === 'Vídeo'
        ).length;
      } else {
        mapa[cat] = base.filter((n) => n.categoria === cat).length;
      }
    }
    return mapa;
  }, [todasNoticias, statusFiltro, tipoMidiaFiltro, busca, apenasOficial]);

  const temFiltrosAtivos =
    apenasOficial ||
    categoriaAtiva !== 'Todas' ||
    statusFiltro !== 'Todos' ||
    tipoMidiaFiltro !== 'Todos' ||
    busca.trim().length > 0;

  const exibirHero = !temFiltrosAtivos && !carregando && noticiasFiltradas.length > 0;

  const heroPrincipal = useMemo(
    () => noticiasFiltradas.find((n) => n.destaqueHero === 'principal'),
    [noticiasFiltradas]
  );
  const heroSecundaria1 = useMemo(
    () => noticiasFiltradas.find((n) => n.destaqueHero === 'secundaria-1'),
    [noticiasFiltradas]
  );
  const heroSecundaria2 = useMemo(
    () => noticiasFiltradas.find((n) => n.destaqueHero === 'secundaria-2'),
    [noticiasFiltradas]
  );

  const feedNoticias = useMemo(() => {
    if (!exibirHero) {
      return noticiasFiltradas;
    }
    const heroIds = new Set(
      [heroPrincipal?.id, heroSecundaria1?.id, heroSecundaria2?.id].filter(Boolean)
    );
    return noticiasFiltradas.filter((n) => !heroIds.has(n.id));
  }, [exibirHero, noticiasFiltradas, heroPrincipal, heroSecundaria1, heroSecundaria2]);

  const handleLimparFiltros = () => {
    setCategoriaAtiva('Todas');
    setStatusFiltro('Todos');
    setTipoMidiaFiltro('Todos');
    setBusca('');
    setApenasOficial(false);
  };

  const handleFiltrarJogador = (nomeJogador: string) => {
    setCategoriaAtiva('Todas');
    setBusca(nomeJogador);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="topo" className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA]">
      <Header
        busca={busca}
        onBuscaChange={setBusca}
        apenasOficial={apenasOficial}
        onToggleApenasOficial={() => setApenasOficial((prev) => !prev)}
        minutosAtualizado={minutosAtualizado}
        atualizando={atualizando}
        onRefresh={handleRefresh}
      />

      <CategoryFilterBar
        categoriaAtiva={categoriaAtiva}
        onSelectCategoria={setCategoriaAtiva}
        contadores={contadoresCategoria}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Alerta de configuração pendente ou erro do Supabase */}
        {!carregando && erroCarga && (
          <div
            role="alert"
            className="mb-6 px-4 py-4 rounded-xl bg-[#121215] border border-[#DC2626]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#FAFAFA]">
                  {configuracaoPendente
                    ? 'Conexão com Supabase aguardando chave pública'
                    : 'Erro ao carregar notícias do banco de dados'}
                </p>
                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5">{erroCarga}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors shrink-0 cursor-pointer self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {/* Barra compacta de filtros por Status e Tipo de Mídia */}
        <div className="mb-6 px-4 py-3 rounded-xl bg-[#121215] border border-[#27272A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#71717A] mr-1">
                Status:
              </span>
              {OPCOES_STATUS.map((st) => {
                const ativo = statusFiltro === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFiltro(st)}
                    aria-pressed={ativo}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      ativo
                        ? 'bg-[#DC2626] text-white font-semibold'
                        : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:block h-4 w-px bg-[#27272A]" aria-hidden="true" />

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#71717A] mr-1">
                Mídia:
              </span>
              {OPCOES_MIDIA.map((opt) => {
                const ativo = tipoMidiaFiltro === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTipoMidiaFiltro(opt.value)}
                    aria-pressed={ativo}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      ativo
                        ? 'bg-[#EAB308] text-[#09090B] font-semibold'
                        : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {temFiltrosAtivos && (
            <div className="flex items-center gap-3 ml-auto">
              {apenasOficial && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Só Oficial
                </span>
              )}
              <button
                type="button"
                onClick={handleLimparFiltros}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limpar filtros</span>
              </button>
            </div>
          )}
        </div>

        {/* Bloco de Destaque (Hero Grid) */}
        {exibirHero && (
          <HeroGrid
            principal={heroPrincipal}
            secundaria1={heroSecundaria1}
            secundaria2={heroSecundaria2}
          />
        )}

        {/* Corpo Principal em 2 Colunas (70% Feed / 30% Widgets do Clube) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Coluna Esquerda (~70% -> 8/12) */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <Newspaper className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide uppercase text-[#FAFAFA]">
                  {exibirHero
                    ? 'Feed de Notícias em Tempo Real'
                    : `${categoriaAtiva === 'Todas' ? 'Notícias Filtradas' : categoriaAtiva}`}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                {carregando
                  ? 'Carregando...'
                  : `${feedNoticias.length} ${
                      feedNoticias.length === 1 ? 'publicação' : 'publicações'
                    }`}
              </span>
            </div>

            {carregando ? (
              <div className="space-y-4" aria-busy="true" aria-live="polite">
                <div className="flex items-center gap-2.5 text-sm text-[#A1A1AA] py-2">
                  <Loader2
                    className="w-4 h-4 text-[#DC2626] animate-spin"
                    aria-hidden="true"
                  />
                  <span>Buscando notícias atualizadas no banco de dados...</span>
                </div>
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-44 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse"
                  />
                ))}
              </div>
            ) : feedNoticias.length === 0 ? (
              <div className="rounded-xl bg-[#121215] border border-[#27272A] p-8 sm:p-10 text-center">
                <p className="font-display text-xl font-bold text-[#FAFAFA] mb-2">
                  {todasNoticias.length === 0
                    ? 'Nenhuma notícia encontrada no momento'
                    : 'Ainda não há notícias para os filtros selecionados'}
                </p>
                <p className="text-sm text-[#A1A1AA] max-w-md mx-auto mb-5">
                  {todasNoticias.length === 0
                    ? 'Assim que o coletor automático salvar novas matérias na tabela "noticias" do Supabase, elas aparecerão aqui ordenadas das mais recentes para as mais antigas.'
                    : 'Experimente selecionar outra categoria, status ou formato de mídia, ou restaure todos os filtros para visualizar todas as publicações.'}
                </p>
                {temFiltrosAtivos ? (
                  <button
                    type="button"
                    onClick={handleLimparFiltros}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors cursor-pointer"
                  >
                    <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Limpar todos os filtros</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Atualizar feed</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {feedNoticias.map((noticia) => (
                  <NewsCard key={noticia.id} noticia={noticia} />
                ))}
              </div>
            )}
          </div>

          {/* Coluna Direita (~30% -> 4/12) - Widgets Fixos do Clube */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            <MercadoWidget itens={mercado} onFiltrarJogador={handleFiltrarJogador} />
            <ProximoJogoWidget jogo={proximoJogo} />
            <VideosSetoristasWidget videos={videos} carregando={carregando} />
          </aside>
        </div>
      </main>

      <footer className="border-t border-[#27272A] bg-[#09090B] mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex items-center gap-2">
            <CruzDeMaltaIcon className="w-4 h-4" />
            <span className="font-display text-sm font-bold text-[#D4D4D8] tracking-wide uppercase">
              RADAR CRUZMALTINO
            </span>
            <span aria-hidden="true">·</span>
            <span>Cobertura independente do Club de Regatas Vasco da Gama</span>
          </div>
          <p className="text-center sm:text-right">
            Classificação editorial: Oficial · Apuração · Especulação
          </p>
        </div>
      </footer>
    </div>
  );
}
