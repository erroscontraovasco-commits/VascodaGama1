import React from 'react';
import { RefreshCw, Search, ShieldCheck, X } from 'lucide-react';
import { CruzDeMaltaIcon } from './CruzDeMaltaIcon';

interface HeaderProps {
  busca: string;
  onBuscaChange: (value: string) => void;
  apenasOficial: boolean;
  onToggleApenasOficial: () => void;
  minutosAtualizado: number;
  atualizando: boolean;
  onRefresh: () => void;
}

export function Header({
  busca,
  onBuscaChange,
  apenasOficial,
  onToggleApenasOficial,
  minutosAtualizado,
  atualizando,
  onRefresh,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-[#27272A]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 sm:gap-3 py-2 lg:h-16 lg:py-0">
          {/* Brand Logo */}
          <a
            href="#topo"
            className="flex items-center gap-2 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
          >
            <CruzDeMaltaIcon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-display text-xl sm:text-[26px] font-extrabold tracking-tight text-[#FAFAFA] uppercase leading-none">
              RADAR <span className="text-[#DC2626]">CRUZMALTINO</span>
            </span>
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
                placeholder="Buscar título, jogador ou assunto (ex: Cuiabano)..."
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

          {/* Controls: Modo Só Oficial + Live Indicator */}
          <div className="order-2 lg:order-3 flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleApenasOficial}
              aria-pressed={apenasOficial}
              title="Ocultar especulações e mostrar apenas notícias Oficiais e Apurações"
              className={`inline-flex items-center gap-2 h-9 sm:h-10 px-3 sm:px-3.5 rounded-md text-xs sm:text-[13px] font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${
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
              <span>Modo Só Oficial</span>
              <span
                className={`hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded uppercase ${
                  apenasOficial
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-[#27272A] text-[#A1A1AA]'
                }`}
              >
                {apenasOficial ? 'ATIVO' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              title="Clique para verificar novas atualizações"
              className="inline-flex items-center gap-2 h-9 sm:h-10 px-2.5 sm:px-3 rounded-md bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] text-xs text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="hidden sm:inline font-mono tabular-nums">
                {atualizando
                  ? 'Atualizando...'
                  : minutosAtualizado === 0
                  ? 'Atualizado agora'
                  : `Atualizado há ${minutosAtualizado} min`}
              </span>
              <span className="sm:hidden font-mono tabular-nums">
                {atualizando ? '...' : `${minutosAtualizado}m`}
              </span>
              <RefreshCw
                className={`w-3 h-3 text-[#71717A] ${atualizando ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
