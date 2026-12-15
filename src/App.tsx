import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FilterX, Newspaper, ShieldCheck } from 'lucide-react';
import { CATEGORIAS, CategoryFilterBar } from './components/CategoryFilterBar';
import { CruzDeMaltaIcon } from './components/CruzDeMaltaIcon';
import { Header } from './components/Header';
import { HeroGrid } from './components/HeroGrid';
import { MercadoWidget } from './components/MercadoWidget';
import { NewsCard } from './components/NewsCard';
import { NoticiaModal } from './components/NoticiaModal';
import { ProximoJogoWidget } from './components/ProximoJogoWidget';
import { VideosSetoristasWidget } from './components/VideosSetoristasWidget';
import {
  fetchAllNoticiasRaw,
  fetchMercadoBola,
  fetchNoticias,
  fetchProximoJogo,
  fetchVideosSetoristas,
} from './services/noticiasService';
import {
  CategoriaNoticia,
  ItemMercado,
  Noticia,
  ProximoJogo,
  VideoSetorista,
} from './types/vasco';

export default function App() {
  const [todasNoticias, setTodasNoticias] = useState<Noticia[]>([]);
  const [noticiasFiltradas, setNoticiasFiltradas] = useState<Noticia[]>([]);
  const [mercado, setMercado] = useState<ItemMercado[]>([]);
  const [proximoJogo, setProximoJogo] = useState<ProximoJogo | null>(null);
  const [videos, setVideos] = useState<VideoSetorista[]>([]);

  const [categoriaAtiva, setCategoriaAtiva] = useState<CategoriaNoticia>('Todas');
  const [busca, setBusca] = useState('');
  const [apenasOficial, setApenasOficial] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [minutosAtualizado, setMinutosAtualizado] = useState(2);
  const [noticiaSelecionada, setNoticiaSelecionada] = useState<Noticia | null>(null);

  const carregarDadosIniciais = useCallback(async () => {
    setCarregando(true);
    try {
      const [rawNoticias, itensMercado, jogo, listaVideos] = await Promise.all([
        fetchAllNoticiasRaw(),
        fetchMercadoBola(),
        fetchProximoJogo(),
        fetchVideosSetoristas(),
      ]);
      setTodasNoticias(rawNoticias);
      setNoticiasFiltradas(rawNoticias);
      setMercado(itensMercado);
      setProximoJogo(jogo);
      setVideos(listaVideos);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  // Atualiza o feed via camada de serviço isolada sempre que filtros mudam
  useEffect(() => {
    let ativo = true;
    const aplicarFiltros = async () => {
      const resultado = await fetchNoticias({
        categoria: categoriaAtiva,
        busca,
        apenasOficial,
      });
      if (ativo) {
        setNoticiasFiltradas(resultado);
      }
    };
    aplicarFiltros();
    return () => {
      ativo = false;
    };
  }, [categoriaAtiva, busca, apenasOficial]);

  const handleRefresh = async () => {
    setAtualizando(true);
    const resultado = await fetchNoticias({
      categoria: categoriaAtiva,
      busca,
      apenasOficial,
    });
    setNoticiasFiltradas(resultado);
    setMinutosAtualizado(0);
    window.setTimeout(() => setAtualizando(false), 350);
  };

  // Calcula contadores das categorias respeitando Modo Só Oficial e Busca atual
  const contadoresCategoria = useMemo(() => {
    const base = todasNoticias.filter((item) => {
      if (apenasOficial && item.status === 'Especulação') {
        return false;
      }
      if (busca.trim().length > 0) {
        const termo = busca.trim().toLowerCase();
        return (
          item.titulo.toLowerCase().includes(termo) ||
          item.resumo.toLowerCase().includes(termo) ||
          item.fonte.toLowerCase().includes(termo) ||
          item.categoria.toLowerCase().includes(termo) ||
          item.tags.some((t) => t.toLowerCase().includes(termo))
        );
      }
      return true;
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
  }, [todasNoticias, apenasOficial, busca]);

  const exibirHero =
    categoriaAtiva === 'Todas' && busca.trim().length === 0 && !carregando;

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
        {/* Faixa de aviso quando Modo Só Oficial ou busca estiver ativa */}
        {(apenasOficial || busca.trim().length > 0 || categoriaAtiva !== 'Todas') && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-[#121215] border border-[#27272A] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#D4D4D8]">
              {apenasOficial && (
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Modo Só Oficial ativo (especulações ocultas)
                </span>
              )}
              {apenasOficial &&
                (busca.trim().length > 0 || categoriaAtiva !== 'Todas') && (
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                )}
              {categoriaAtiva !== 'Todas' && (
                <span>
                  Categoria: <strong className="text-[#FAFAFA]">{categoriaAtiva}</strong>
                </span>
              )}
              {busca.trim().length > 0 && (
                <span>
                  Busca: <strong className="text-[#EAB308]">"{busca.trim()}"</strong>
                </span>
              )}
              <span className="text-[#52525B]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                {noticiasFiltradas.length}{' '}
                {noticiasFiltradas.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLimparFiltros}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          </div>
        )}

        {/* Bloco de Destaque (Hero Grid) */}
        {exibirHero && (
          <HeroGrid
            principal={heroPrincipal}
            secundaria1={heroSecundaria1}
            secundaria2={heroSecundaria2}
            onSelectNoticia={setNoticiaSelecionada}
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
                    : `${categoriaAtiva === 'Todas' ? 'Resultados' : categoriaAtiva}`}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                {feedNoticias.length}{' '}
                {feedNoticias.length === 1 ? 'publicação' : 'publicações'}
              </span>
            </div>

            {carregando ? (
              <div className="space-y-4" aria-busy="true">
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
                  Nenhuma notícia encontrada para os filtros selecionados
                </p>
                <p className="text-sm text-[#A1A1AA] max-w-md mx-auto mb-5">
                  Tente buscar por outro jogador ou assunto, ou desative o Modo Só
                  Oficial para visualizar também as especulações do mercado.
                </p>
                <button
                  type="button"
                  onClick={handleLimparFiltros}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors cursor-pointer"
                >
                  <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restaurar todas as notícias</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {feedNoticias.map((noticia) => (
                  <NewsCard
                    key={noticia.id}
                    noticia={noticia}
                    onSelectNoticia={setNoticiaSelecionada}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Coluna Direita (~30% -> 4/12) - Widgets Fixos do Clube */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            <MercadoWidget itens={mercado} onFiltrarJogador={handleFiltrarJogador} />
            <ProximoJogoWidget jogo={proximoJogo} />
            <VideosSetoristasWidget videos={videos} />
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

      <NoticiaModal
        noticia={noticiaSelecionada}
        onClose={() => setNoticiaSelecionada(null)}
      />
    </div>
  );
}
