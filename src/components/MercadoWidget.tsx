import React, { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { ItemMercado, MercadoStatus } from '../types/vasco';

interface MercadoWidgetProps {
  itens: ItemMercado[];
  onFiltrarJogador: (nome: string) => void;
}

const GRUPOS_MERCADO: {
  status: MercadoStatus;
  corTexto: string;
  corBg: string;
  corBorda: string;
}[] = [
  {
    status: 'Fechados',
    corTexto: 'text-emerald-400',
    corBg: 'bg-emerald-500/10',
    corBorda: 'border-emerald-500/30',
  },
  {
    status: 'Em Negociação',
    corTexto: 'text-sky-400',
    corBg: 'bg-sky-500/10',
    corBorda: 'border-sky-500/30',
  },
  {
    status: 'Sondagens',
    corTexto: 'text-amber-400',
    corBg: 'bg-amber-500/10',
    corBorda: 'border-amber-500/30',
  },
  {
    status: 'Saídas',
    corTexto: 'text-red-400',
    corBg: 'bg-red-500/10',
    corBorda: 'border-red-500/30',
  },
];

export function MercadoWidget({ itens, onFiltrarJogador }: MercadoWidgetProps) {
  const [filtroStatus, setFiltroStatus] = useState<'Todos' | MercadoStatus>('Todos');

  const gruposVisiveis =
    filtroStatus === 'Todos'
      ? GRUPOS_MERCADO
      : GRUPOS_MERCADO.filter((g) => g.status === filtroStatus);

  return (
    <section
      aria-label="Radar do Mercado da Bola 2027"
      className="bg-[#121215] border border-[#27272A] rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#EAB308]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold tracking-wide text-[#FAFAFA] uppercase">
            Radar do Mercado da Bola 2027
          </h2>
        </div>
      </div>

      {/* Filtro compacto de status */}
      <div className="flex flex-wrap gap-1 mb-4 pb-3 border-b border-[#27272A]">
        {(['Todos', 'Fechados', 'Em Negociação', 'Sondagens', 'Saídas'] as const).map(
          (status) => {
            const ativo = filtroStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFiltroStatus(status)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ativo
                    ? 'bg-[#DC2626] text-white font-semibold'
                    : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                {status}
              </button>
            );
          }
        )}
      </div>

      {/* Lista agrupada por status */}
      <div className="space-y-4">
        {gruposVisiveis.map((grupo) => {
          const jogadores = itens.filter((i) => i.status === grupo.status);
          if (jogadores.length === 0) return null;

          return (
            <div key={grupo.status}>
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded border ${grupo.corBg} ${grupo.corTexto} ${grupo.corBorda}`}
                >
                  {grupo.status}
                </span>
                <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                  {jogadores.length}
                </span>
              </div>

              <ul className="divide-y divide-[#27272A]/70">
                {jogadores.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-1 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <button
                        type="button"
                        onClick={() => onFiltrarJogador(item.jogador)}
                        title={`Filtrar notícias sobre ${item.jogador}`}
                        className="text-sm font-semibold text-[#FAFAFA] hover:text-[#EAB308] text-left transition-colors cursor-pointer"
                      >
                        {item.jogador}
                      </button>
                      <span className="font-mono text-[11px] text-[#A1A1AA] shrink-0 tabular-nums">
                        {item.posicao} · {item.idade}a
                      </span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">
                      {item.resumo}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
