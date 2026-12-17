import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  FilterX,
  Flame,
  Loader2,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CATEGORIAS, CategoryFilterBar } from './components/CategoryFilterBar';
import { ElencoSection } from './components/ElencoSection';
import { FutebolAoVivoSection } from './components/FutebolAoVivoSection';
import { GuardadosDrawer } from './components/GuardadosDrawer';
import { Header } from './components/Header';
import { HeroGrid } from './components/HeroGrid';
import { LeituraRapidaModal } from './components/LeituraRapidaModal';
import { MercadoCentralSection } from './components/MercadoCentralSection';
import { MercadoWidget } from './components/MercadoWidget';
import { NewsCard } from './components/NewsCard';
import { NewsJsonLd } from './components/NewsJsonLd';
import { PainelAdminSection } from './components/PainelAdminSection';
import { PortalNav } from './components/PortalNav';
import { ProximoJogoWidget } from './components/ProximoJogoWidget';
import { RadarBrandIcon } from './components/RadarBrandIcon';
import { TorcidaMultimidiaSection } from './components/TorcidaMultimidiaSection';
import { VideosSetoristasWidget } from './components/VideosSetoristasWidget';
import {
  atribuirDestaquesHero,
  carregarGuardadosStorage,
  extrairVideosDasNoticias,
  fetchMercadoBola,
  fetchNoticias,
  fetchProximoJogo,
  filtrarNoticiasLocalmente,
  salvarGuardadosStorage,
  subscribeNoticiasRealtime,
} from './services/noticiasService';
import {
  CategoriaNoticia,
  FiltroStatus,
  FiltroTipoMidia,
  ItemMercado,
  Noticia,
  ProximoJogo,
  SecaoPortal,
} from './types/vasco';

const OPCOES_STATUS: FiltroStatus[] = ['Todos', 'Oficial', 'Apuração', 'Especulação'];
const OPCOES_MIDIA: { label: string; value: FiltroTipoMidia }[] = [
  { label: 'Todos os formatos', value: 'Todos' },
  { label: 'Artigos', value: 'Artigo' },
  { label: 'Vídeos', value: 'Vídeo' },
];
const INTERVALO_POLLING_MS = 60_000;

export default function App() {
  const [secaoAtiva, setSecaoAtiva] = useState<SecaoPortal>('noticias');
  const [todasNoticias, setTodasNoticias] = useState<Noticia[]>([]);
  const [novasNoticiasPendentes, setNovasNoticiasPendentes] = useState<Noticia[]>([]);
  const [mercado, setMercado] = useState<ItemMercado[]>([]);
  const [proximoJogo, setProximoJogo] = useState<ProximoJogo | null>(null);

  const [categoriaAtiva, setCategoriaAtiva] = useState<CategoriaNoticia>('Todas');
  const [statusFiltro, setStatusFiltro] = useState<FiltroStatus>('Todos');
  const [tipoMidiaFiltro, setTipoMidiaFiltro] = useState<FiltroTipoMidia>('Todos');
  const [buscaInput, setBuscaInput] = useState('');
  const [buscaDebounced, setBuscaDebounced] = useState('');
  const [apenasOficial, setApenasOficial] = useState(false);
  const [modoResumoRapido, setModoResumoRapido] = useState(false);

  const [guardados, setGuardados] = useState<Noticia[]>(() =>
    carregarGuardadosStorage()
  );
  const [drawerGuardadosAberto, setDrawerGuardadosAberto] = useState(false);
  const [noticiaLeituraRapida, setNoticiaLeituraRapida] = useState<Noticia | null>(
    null
  );

  useEffect(() => {
    salvarGuardadosStorage(guardados);
  }, [guardados]);

  const guardadosIds = useMemo(
    () => new Set(guardados.map((item) => item.id)),
    [guardados]
  );

  const handleToggleGuardar = useCallback((noticia: Noticia) => {
    setGuardados((prev) => {
      const existe = prev.some((item) => item.id === noticia.id);
      if (existe) {
        return prev.filter((item) => item.id !== noticia.id);
      }
      return [noticia, ...prev];
    });
  }, []);

  useEffect(() => {
    if (buscaInput.trim() === '') {
      setBuscaDebounced('');
      return;
    }
    const timer = window.setTimeout(() => {
      setBuscaDebounced(buscaInput);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [buscaInput]);

  const [carregando, setCarregando] = useState(true);
  const [carregandoMercado, setCarregandoMercado] = useState(true);
  const [erroMercado, setErroMercado] = useState<string | null>(null);
  const [carregandoJogo, setCarregandoJogo] = useState(true);
  const [erroJogo, setErroJogo] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const [realtimeAtivo, setRealtimeAtivo] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [configuracaoPendente, setConfiguracaoPendente] = useState(false);
  const [ultimoSyncEm, setUltimoSyncEm] = useState<number>(() => Date.now());
  const [minutosAtualizado, setMinutosAtualizado] = useState(0);

  const todasNoticiasRef = useRef<Noticia[]>([]);
  const pendentesRef = useRef<Noticia[]>([]);
  const carregandoRef = useRef(true);

  useEffect(() => {
    todasNoticiasRef.current = todasNoticias;
  }, [todasNoticias]);

  useEffect(() => {
    pendentesRef.current = novasNoticiasPendentes;
  }, [novasNoticiasPendentes]);

  useEffect(() => {
    carregandoRef.current = carregando;
  }, [carregando]);

  const enfileirarNovasNoticias = useCallback((candidatas: Noticia[]) => {
    if (candidatas.length === 0) return;

    const existentesIds = new Set(todasNoticiasRef.current.map((n) => n.id));
    const pendentesIds = new Set(pendentesRef.current.map((n) => n.id));

    const realmenteNovas = candidatas.filter(
      (item) => !existentesIds.has(item.id) && !pendentesIds.has(item.id)
    );

    if (realmenteNovas.length === 0) return;

    if (todasNoticiasRef.current.length === 0) {
      const ordenadas = atribuirDestaquesHero(
        [...realmenteNovas].sort(
          (a, b) =>
            new Date(b.publicadoEm).getTime() - new Date(a.publicadoEm).getTime()
        )
      );
      setTodasNoticias(ordenadas);
      return;
    }

    setNovasNoticiasPendentes((prev) => {
      const prevIds = new Set(prev.map((p) => p.id));
      const semDuplicata = realmenteNovas.filter((n) => !prevIds.has(n.id));
      return [...semDuplicata, ...prev].sort(
        (a, b) =>
          new Date(b.publicadoEm).getTime() - new Date(a.publicadoEm).getTime()
      );
    });
  }, []);

  const recarregarMercado = useCallback(async () => {
    setCarregandoMercado(true);
    setErroMercado(null);
    try {
      const res = await fetchMercadoBola();
      setMercado(res.itens);
      setErroMercado(res.erro ?? null);
    } finally {
      setCarregandoMercado(false);
    }
  }, []);

  const recarregarProximoJogo = useCallback(async () => {
    setCarregandoJogo(true);
    setErroJogo(null);
    try {
      const res = await fetchProximoJogo();
      setProximoJogo(res.jogo);
      setErroJogo(res.erro ?? null);
    } finally {
      setCarregandoJogo(false);
    }
  }, []);

  const carregarDadosIniciais = useCallback(async () => {
    setCarregando(true);
    setCarregandoMercado(true);
    setCarregandoJogo(true);
    setErroCarga(null);
    setErroMercado(null);
    setErroJogo(null);
    setConfiguracaoPendente(false);
    try {
      const [resultadoNoticias, resultadoMercado, resultadoJogo] =
        await Promise.all([
          fetchNoticias(),
          fetchMercadoBola(),
          fetchProximoJogo(),
        ]);

      setTodasNoticias(resultadoNoticias.noticias);
      setNovasNoticiasPendentes([]);
      setErroCarga(resultadoNoticias.erro ?? null);
      setConfiguracaoPendente(Boolean(resultadoNoticias.configuracaoPendente));

      setMercado(resultadoMercado.itens);
      setErroMercado(resultadoMercado.erro ?? null);

      setProximoJogo(resultadoJogo.jogo);
      setErroJogo(resultadoJogo.erro ?? null);

      setUltimoSyncEm(Date.now());
      setMinutosAtualizado(0);
    } finally {
      setCarregando(false);
      setCarregandoMercado(false);
      setCarregandoJogo(false);
    }
  }, []);

  useEffect(() => {
    void carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  useEffect(() => {
    const unsubscribe = subscribeNoticiasRealtime({
      onStatusChange: (conectado) => {
        setRealtimeAtivo(conectado);
      },
      onInsert: (novaNoticia) => {
        setUltimoSyncEm(Date.now());
        setMinutosAtualizado(0);
        enfileirarNovasNoticias([novaNoticia]);
      },
      onUpdate: (atualizada) => {
        setTodasNoticias((prev) =>
          atribuirDestaquesHero(
            prev.map((item) => (item.id === atualizada.id ? atualizada : item))
          )
        );
        setNovasNoticiasPendentes((prev) =>
          prev.map((item) => (item.id === atualizada.id ? atualizada : item))
        );
      },
      onDelete: (idRemovido) => {
        setTodasNoticias((prev) =>
          atribuirDestaquesHero(prev.filter((item) => item.id !== idRemovido))
        );
        setNovasNoticiasPendentes((prev) =>
          prev.filter((item) => item.id !== idRemovido)
        );
      },
    });

    return unsubscribe;
  }, [enfileirarNovasNoticias]);

  const sincronizarSilenciosamente = useCallback(async () => {
    if (carregandoRef.current) return;

    const resultado = await fetchNoticias();
    setMinutosAtualizado(Math.max(0, Math.floor((Date.now() - ultimoSyncEm) / 60000)));

    if (resultado.erro || resultado.configuracaoPendente) {
      return;
    }

    setUltimoSyncEm(Date.now());
    setMinutosAtualizado(0);

    if (todasNoticiasRef.current.length === 0) {
      setTodasNoticias(resultado.noticias);
    } else {
      enfileirarNovasNoticias(resultado.noticias);
      setTodasNoticias((prev) => atribuirDestaquesHero(prev));
    }
  }, [enfileirarNovasNoticias, ultimoSyncEm]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sincronizarSilenciosamente();
      } else {
        setMinutosAtualizado(
          Math.max(0, Math.floor((Date.now() - ultimoSyncEm) / 60000))
        );
      }
    }, INTERVALO_POLLING_MS);

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - ultimoSyncEm >= INTERVALO_POLLING_MS
      ) {
        void sincronizarSilenciosamente();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [sincronizarSilenciosamente, ultimoSyncEm]);

  const handleAplicarNovasNoticias = () => {
    if (novasNoticiasPendentes.length === 0) return;

    setTodasNoticias((prev) => {
      const idsExistentes = new Set(prev.map((n) => n.id));
      const exclusivas = novasNoticiasPendentes.filter(
        (n) => !idsExistentes.has(n.id)
      );
      const mescladas = [...exclusivas, ...prev]
        .sort(
          (a, b) =>
            new Date(b.publicadoEm).getTime() - new Date(a.publicadoEm).getTime()
        )
        .slice(0, 60);
      return atribuirDestaquesHero(mescladas);
    });

    setNovasNoticiasPendentes([]);
    setUltimoSyncEm(Date.now());
    setMinutosAtualizado(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const noticiasFiltradas = useMemo(
    () =>
      filtrarNoticiasLocalmente(todasNoticias, {
        categoria: categoriaAtiva,
        status: statusFiltro,
        tipoMidia: tipoMidiaFiltro,
        busca: buscaDebounced,
        apenasOficial,
      }),
    [
      todasNoticias,
      categoriaAtiva,
      statusFiltro,
      tipoMidiaFiltro,
      buscaDebounced,
      apenasOficial,
    ]
  );

  const videos = useMemo(
    () => extrairVideosDasNoticias(todasNoticias),
    [todasNoticias]
  );

  const handleRefresh = useCallback(async () => {
    if (atualizando) return;
    setAtualizando(true);
    setErroCarga(null);
    setConfiguracaoPendente(false);
    try {
      const [resultado, resultadoMercado, resultadoJogo] = await Promise.all([
        fetchNoticias(),
        fetchMercadoBola(),
        fetchProximoJogo(),
      ]);
      setTodasNoticias(resultado.noticias);
      setNovasNoticiasPendentes([]);
      setErroCarga(resultado.erro ?? null);
      setConfiguracaoPendente(Boolean(resultado.configuracaoPendente));
      setMercado(resultadoMercado.itens);
      setErroMercado(resultadoMercado.erro ?? null);
      setProximoJogo(resultadoJogo.jogo);
      setErroJogo(resultadoJogo.erro ?? null);
      setUltimoSyncEm(Date.now());
      setMinutosAtualizado(0);
    } finally {
      window.setTimeout(() => setAtualizando(false), 350);
    }
  }, [atualizando]);

  const contadoresCategoria = useMemo(() => {
    const base = filtrarNoticiasLocalmente(todasNoticias, {
      status: statusFiltro,
      tipoMidia: tipoMidiaFiltro,
      busca: buscaDebounced,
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
  }, [
    todasNoticias,
    statusFiltro,
    tipoMidiaFiltro,
    buscaDebounced,
    apenasOficial,
  ]);

  const temFiltrosAtivos =
    apenasOficial ||
    categoriaAtiva !== 'Todas' ||
    statusFiltro !== 'Todos' ||
    tipoMidiaFiltro !== 'Todos' ||
    buscaInput.trim().length > 0;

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

  // Seções editoriais na Home quando sem filtros
  const noticiasMercadoDestaque = useMemo(
    () => feedNoticias.filter((n) => n.categoria === 'Mercado da Bola').slice(0, 4),
    [feedNoticias]
  );
  const noticiasBastidoresDestaque = useMemo(
    () =>
      feedNoticias
        .filter(
          (n) =>
            n.categoria === 'Bastidores & SAF' || n.categoria === 'São Januário'
        )
        .slice(0, 4),
    [feedNoticias]
  );
  const noticiasBaseFemDestaque = useMemo(
    () =>
      feedNoticias
        .filter(
          (n) =>
            n.categoria === 'Base' ||
            n.categoria === 'Feminino' ||
            n.tipoMidia === 'Vídeo'
        )
        .slice(0, 4),
    [feedNoticias]
  );

  const handleLimparFiltros = () => {
    setCategoriaAtiva('Todas');
    setStatusFiltro('Todos');
    setTipoMidiaFiltro('Todos');
    setBuscaInput('');
    setBuscaDebounced('');
    setApenasOficial(false);
  };

  const handleFiltrarJogador = (nomeJogador: string) => {
    setSecaoAtiva('noticias');
    setCategoriaAtiva('Todas');
    setBuscaInput(nomeJogador);
    setBuscaDebounced(nomeJogador);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="topo" className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA]">
      <NewsJsonLd noticias={todasNoticias} />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#DC2626] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#FAFAFA]"
      >
        Pular para o conteúdo principal
      </a>

      <Header
        busca={buscaInput}
        onBuscaChange={(val) => {
          setBuscaInput(val);
          if (val.trim().length > 0 && secaoAtiva !== 'noticias' && secaoAtiva !== 'mercado') {
            setSecaoAtiva('noticias');
          }
        }}
        apenasOficial={apenasOficial}
        onToggleApenasOficial={() => setApenasOficial((prev) => !prev)}
        modoResumoRapido={modoResumoRapido}
        onToggleResumoRapido={() => setModoResumoRapido((prev) => !prev)}
        totalGuardados={guardados.length}
        onAbrirGuardados={() => setDrawerGuardadosAberto(true)}
        minutosAtualizado={minutosAtualizado}
        atualizando={atualizando}
        onRefresh={() => void handleRefresh()}
        onVoltarInicio={() => {
          setSecaoAtiva('noticias');
          handleLimparFiltros();
        }}
      />

      <PortalNav
        secaoAtiva={secaoAtiva}
        onSelectSecao={setSecaoAtiva}
        temJogoAoVivo={proximoJogo?.status === 'ao_vivo'}
      />

      {secaoAtiva === 'noticias' && (
        <CategoryFilterBar
          categoriaAtiva={categoriaAtiva}
          onSelectCategoria={setCategoriaAtiva}
          contadores={contadoresCategoria}
        />
      )}

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none"
      >
        {/* Pílula flutuante/fixa de novas notícias via Realtime ou Polling 60s */}
        {novasNoticiasPendentes.length > 0 && secaoAtiva === 'noticias' && (
          <div className="sticky top-[104px] lg:top-[76px] z-30 flex justify-center mb-5 pointer-events-none">
            <button
              type="button"
              onClick={handleAplicarNovasNoticias}
              aria-live="polite"
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-black/60 border border-white/15 transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {novasNoticiasPendentes.length === 1
                  ? '1 nova notícia'
                  : `${novasNoticiasPendentes.length} novas notícias`}
              </span>
              <span className="hidden sm:inline text-white/90 font-normal">
                · Atualizar feed
              </span>
            </button>
          </div>
        )}

        {/* Alerta de configuração pendente ou erro do Supabase */}
        {!carregando && erroCarga && secaoAtiva === 'noticias' && (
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
              onClick={() => void handleRefresh()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors shrink-0 cursor-pointer self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {secaoAtiva === 'noticias' && (
          <>
            {/* Barra compacta de filtros por Status, Mídia e Resumo Rápido mobile */}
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
                            ? 'bg-[#FAFAFA] text-[#09090B] font-semibold'
                            : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setModoResumoRapido((prev) => !prev)}
                  aria-pressed={modoResumoRapido}
                  className={`sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border cursor-pointer ${
                    modoResumoRapido
                      ? 'bg-[#DC2626]/20 border-[#DC2626]/60 text-white'
                      : 'bg-[#18181B] border-[#27272A] text-[#A1A1AA]'
                  }`}
                >
                  <Zap className="w-3 h-3" aria-hidden="true" />
                  <span>Resumo Rápido</span>
                </button>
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
                termoBusca={buscaDebounced}
                guardadosIds={guardadosIds}
                onToggleGuardar={handleToggleGuardar}
                onAbrirLeituraRapida={setNoticiaLeituraRapida}
              />
            )}

            {/* Corpo Principal em 2 Colunas (Feed Editorial / Widgets do Clube) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-8 space-y-8">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#27272A]">
                    <div className="flex items-center gap-2.5">
                      <Newspaper className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                      <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide uppercase text-[#FAFAFA]">
                        {exibirHero
                          ? 'Últimas da Colina'
                          : `${categoriaAtiva === 'Todas' ? 'Notícias Filtradas' : categoriaAtiva}`}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden sm:inline font-mono text-[11px] text-[#71717A]">
                        {realtimeAtivo ? 'Tempo real ativo' : 'Sincronização 60s'}
                      </span>
                      <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                        {carregando
                          ? 'Carregando...'
                          : `${feedNoticias.length} ${
                              feedNoticias.length === 1 ? 'publicação' : 'publicações'
                            }`}
                      </span>
                    </div>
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
                          onClick={() => void handleRefresh()}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-[#FAFAFA] transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Atualizar feed</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className={modoResumoRapido ? 'space-y-2.5' : 'space-y-4'}>
                      {feedNoticias.map((noticia) => (
                        <NewsCard
                          key={noticia.id}
                          noticia={noticia}
                          termoBusca={buscaDebounced}
                          modoResumoRapido={modoResumoRapido}
                          guardada={guardadosIds.has(noticia.id)}
                          onToggleGuardar={handleToggleGuardar}
                          onAbrirLeituraRapida={setNoticiaLeituraRapida}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Blocos editoriais temáticos na Home quando sem filtros */}
                {exibirHero && noticiasMercadoDestaque.length > 0 && (
                  <section aria-label="Mercado em Foco" className="pt-4 border-t border-[#27272A] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Flame className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                        <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
                          Mercado em Foco
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSecaoAtiva('mercado')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                      >
                        <span>Ver Central do Mercado</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {noticiasMercadoDestaque.map((item) => (
                        <NewsCard
                          key={`mkt-${item.id}`}
                          noticia={item}
                          modoResumoRapido
                          guardada={guardadosIds.has(item.id)}
                          onToggleGuardar={handleToggleGuardar}
                          onAbrirLeituraRapida={setNoticiaLeituraRapida}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {exibirHero && noticiasBastidoresDestaque.length > 0 && (
                  <section aria-label="Bastidores, SAF e São Januário" className="pt-4 border-t border-[#27272A] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
                        Bastidores, SAF & São Januário
                      </h2>
                      <button
                        type="button"
                        onClick={() => setCategoriaAtiva('Bastidores & SAF')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <span>Filtrar categoria</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {noticiasBastidoresDestaque.map((item) => (
                        <NewsCard
                          key={`bst-${item.id}`}
                          noticia={item}
                          modoResumoRapido
                          guardada={guardadosIds.has(item.id)}
                          onToggleGuardar={handleToggleGuardar}
                          onAbrirLeituraRapida={setNoticiaLeituraRapida}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {exibirHero && noticiasBaseFemDestaque.length > 0 && (
                  <section aria-label="Base, Feminino e Vídeos" className="pt-4 border-t border-[#27272A] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
                        Base, Feminino & Multimídia
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSecaoAtiva('torcida')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <span>Abrir Torcida & Vídeos</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {noticiasBaseFemDestaque.map((item) => (
                        <NewsCard
                          key={`bfv-${item.id}`}
                          noticia={item}
                          modoResumoRapido
                          guardada={guardadosIds.has(item.id)}
                          onToggleGuardar={handleToggleGuardar}
                          onAbrirLeituraRapida={setNoticiaLeituraRapida}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Coluna Direita (~30% -> 4/12) - Widgets Fixos do Clube */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
                <ProximoJogoWidget
                  jogo={proximoJogo}
                  carregando={carregandoJogo}
                  erro={erroJogo}
                  onRetry={() => void recarregarProximoJogo()}
                />
                <MercadoWidget
                  itens={mercado}
                  carregando={carregandoMercado}
                  erro={erroMercado}
                  onRetry={() => void recarregarMercado()}
                  onFiltrarJogador={handleFiltrarJogador}
                />
                <VideosSetoristasWidget videos={videos} carregando={carregando} />
              </aside>
            </div>
          </>
        )}

        {secaoAtiva === 'mercado' && (
          <MercadoCentralSection
            noticias={todasNoticias}
            itensMercado={mercado}
            carregandoMercado={carregandoMercado}
            erroMercado={erroMercado}
            onRetryMercado={() => void recarregarMercado()}
            termoBusca={buscaDebounced}
            modoResumoRapido={modoResumoRapido}
            guardadosIds={guardadosIds}
            onToggleGuardar={handleToggleGuardar}
            onAbrirLeituraRapida={setNoticiaLeituraRapida}
            onFiltrarJogador={handleFiltrarJogador}
          />
        )}

        {secaoAtiva === 'futebol' && <FutebolAoVivoSection />}

        {secaoAtiva === 'elenco' && <ElencoSection />}

        {secaoAtiva === 'torcida' && (
          <TorcidaMultimidiaSection
            noticias={todasNoticias}
            onAbrirLeituraRapida={setNoticiaLeituraRapida}
          />
        )}

        {secaoAtiva === 'admin' && (
          <PainelAdminSection
            noticias={todasNoticias}
            itensMercado={mercado}
            onRecarregarTudo={carregarDadosIniciais}
          />
        )}
      </main>

      <LeituraRapidaModal
        noticia={noticiaLeituraRapida}
        guardada={noticiaLeituraRapida ? guardadosIds.has(noticiaLeituraRapida.id) : false}
        onToggleGuardar={handleToggleGuardar}
        onClose={() => setNoticiaLeituraRapida(null)}
      />

      <GuardadosDrawer
        aberto={drawerGuardadosAberto}
        noticias={guardados}
        onClose={() => setDrawerGuardadosAberto(false)}
        onRemover={(id) => setGuardados((prev) => prev.filter((item) => item.id !== id))}
        onLimparTodos={() => setGuardados([])}
        onAbrirLeituraRapida={(noticia) => setNoticiaLeituraRapida(noticia)}
      />

      <footer className="border-t border-[#27272A] bg-[#09090B] mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4 text-xs text-[#71717A]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <RadarBrandIcon className="w-5 h-5" />
              <span className="font-display text-sm font-bold text-[#D4D4D8] tracking-wide uppercase">
                RADAR CRUZMALTINO
              </span>
              <span aria-hidden="true">·</span>
              <span>Portal independente dedicado ao Club de Regatas Vasco da Gama</span>
            </div>
            <p className="text-center sm:text-right">
              Classificação editorial: Oficial · Apuração · Especulação
            </p>
          </div>

          <p className="pt-3 border-t border-[#27272A]/70 text-[11px] leading-relaxed text-[#71717A] text-center sm:text-left">
            Site independente, sem vínculo oficial com o Club de Regatas Vasco da
            Gama. Todas as marcas, escudos e imagens exibidos pertencem a seus
            respectivos titulares e veículos de origem. Para pedidos de remoção ou
            ajuste de créditos, envie e-mail para{' '}
            <a
              href="mailto:erroscontraovasco@gmail.com"
              className="text-[#A1A1AA] hover:text-[#FAFAFA] underline underline-offset-2"
            >
              erroscontraovasco@gmail.com
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
