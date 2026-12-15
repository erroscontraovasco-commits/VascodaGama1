import React from 'react';
import { CategoriaNoticia } from '../types/vasco';

export const CATEGORIAS: CategoriaNoticia[] = [
  'Todas',
  'Mercado da Bola',
  'Futebol Profissional',
  'Bastidores & SAF',
  'São Januário',
  'Base',
  'Feminino',
  'Vídeos',
];

interface CategoryFilterBarProps {
  categoriaAtiva: CategoriaNoticia;
  onSelectCategoria: (categoria: CategoriaNoticia) => void;
  contadores: Record<CategoriaNoticia, number>;
}

export function CategoryFilterBar({
  categoriaAtiva,
  onSelectCategoria,
  contadores,
}: CategoryFilterBarProps) {
  return (
    <nav
      aria-label="Filtrar notícias por categoria"
      className="bg-[#0E0E11] border-b border-[#27272A]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5">
          {CATEGORIAS.map((categoria) => {
            const ativa = categoriaAtiva === categoria;
            const total = contadores[categoria] ?? 0;

            return (
              <button
                key={categoria}
                type="button"
                onClick={() => onSelectCategoria(categoria)}
                aria-pressed={ativa}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                  ativa
                    ? 'bg-[#DC2626] text-white font-semibold'
                    : 'bg-transparent text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'
                }`}
              >
                <span>{categoria}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    ativa ? 'text-white/90' : 'text-[#71717A]'
                  }`}
                >
                  {total}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
