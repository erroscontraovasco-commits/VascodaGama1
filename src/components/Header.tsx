import {
  Bookmark,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { RadarBrandIcon } from './RadarBrandIcon';

interface HeaderProps {
  busca: string;
  onBuscaChange: (value: string) => void;
  apenasOficial: boolean;
  onToggleApenasOficial: () => void;
  modoResumoRapido: boolean;
  onToggleResumoRapido: () => void;
  totalGuardados: number;
  onAbrirGuardados: () => void;
  minutosAtualizado: number;
  atualizando: boolean;
  onRefresh: () => void;
  onVoltarInicio?: () => void;
}

export function Header({
  busca,
  onBuscaChange,
  apenasOficial,
  onToggleApenasOficial,
  modoResumoRapido,
  onToggleResumoRapido,
  totalGuardados,
  onAbrirGuardados,
  minutosAtualizado,
  atualizando,
  onRefresh,
  onVoltarInicio,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-[#27272A]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 sm:gap-3 py-2.5 lg:h-16 lg:py-0">
          {/* Brand Logo */}
          <a
            href="#topo"
            onClick={() => onVoltarInicio?.()}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
          >
            <RadarBrandIcon className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-200 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl sm:text-[25px] font-extrabold tracking-tight text-[#FAFAFA] uppercase leading-none">
                RADAR <span className="text-[#DC2626]">CRUZMALTINO</span>
              </span>
              <span className="hidden sm:block font-mono text-[9px] tracking-[0.18em] uppercase text-[#71717A] mt-0.5">
                Cobertura Independente · Vasco da Gama
              </span>
            </div>
          </a>

          {/* Real-time Search */}
          <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-md">
            <label htmlFor="busca-noticias" className="sr-only">
              Buscar notícias por título, jogador ou assunto
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#A1A1AA] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="busca-noticias"
                type="text"
                value={busca}
                onChange={(e) => onBuscaChange(e.target.value)}
                placeholder="Buscar notícia, jogador ou assunto (ex: Cuiabano)..."
                className="w-full h-9 lg:h-10 pl-9 pr-9 bg-[#121215] border border-[#27272A] rounded-md text-xs sm:text-sm text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626] transition-colors"
              />
              {busca.length > 0 && (
                <button
                  type="button"
                  onClick={() => onBuscaChange('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 p-1 text-[#A1A1AA] hover:text-[#FAFAFA] rounded transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleResumoRapido}
              aria-pressed={modoResumoRapido}
              title="Alternar modo de leitura rápida compacta"
              className={`hidden sm:inline-flex items-center gap-1.5 h-9 lg:h-10 px-2.5 rounded-md text-xs font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                modoResumoRapido
                  ? 'bg-[#DC2626]/20 border-[#DC2626]/60 text-white'
                  : 'bg-[#121215] border-[#27272A] text-[#D4D4D8] hover:border-[#3F3F46] hover:bg-[#18181B]'
              }`}
            >
              <Zap
                className={`w-3.5 h-3.5 ${
                  modoResumoRapido ? 'text-[#DC2626]' : 'text-[#A1A1AA]'
                }`}
                aria-hidden="true"
              />
              <span>Resumo Rápido</span>
            </button>

            <button
              type="button"
              onClick={onAbrirGuardados}
              aria-label={`Abrir notícias guardadas para ler depois (${totalGuardados})`}
              title="Matérias guardadas para ler depois"
              className="inline-flex items-center gap-1.5 h-9 lg:h-10 px-2.5 rounded-md text-xs font-semibold bg-[#121215] border border-[#27272A] text-[#FAFAFA] hover:border-[#DC2626]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  totalGuardados > 0 ? 'text-[#DC2626] fill-[#DC2626]' : 'text-[#A1A1AA]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden md:inline">Guardados</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#27272A] text-[#FAFAFA] tabular-nums">
                {totalGuardados}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleApenasOficial}
              aria-pressed={apenasOficial}
              title="Ocultar especulações e mostrar apenas notícias Oficiais e Apurações"
              className={`inline-flex items-center gap-1.5 h-9 lg:h-10 px-2.5 sm:px-3 rounded-md text-xs font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                apenasOficial
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-[0_0_0_1px_rgba(16,185,129,0.2)]'
                  : 'bg-[#121215] border-[#27272A] text-[#FAFAFA] hover:border-[#3F3F46] hover:bg-[#18181B]'
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  apenasOficial ? 'text-emerald-400' : 'text-[#EAB308]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Só Oficial</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded uppercase ${
                  apenasOficial
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-[#27272A] text-[#A1A1AA]'
                }`}
              >
                {apenasOficial ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              title="Clique para verificar novas atualizações"
              className="inline-flex items-center gap-1.5 h-9 lg:h-10 px-2.5 rounded-md bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] text-xs text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="hidden xl:inline font-mono tabular-nums">
                {atualizando
                  ? 'Atualizando...'
                  : minutosAtualizado === 0
                  ? 'Agora'
                  : `${minutosAtualizado}m`}
              </span>
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#71717A] ${atualizando ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
