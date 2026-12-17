import {
  ArrowRightLeft,
  Flame,
  Newspaper,
  Radio,
  Shield,
  Users,
} from 'lucide-react';
import { SecaoPortal } from '../types/vasco';

interface PortalNavProps {
  secaoAtiva: SecaoPortal;
  onSelectSecao: (secao: SecaoPortal) => void;
  temJogoAoVivo?: boolean;
}

const ITENS_NAVEGACAO: {
  id: SecaoPortal;
  label: string;
  icone: typeof Newspaper;
}[] = [
  { id: 'noticias', label: 'Central de Notícias', icone: Newspaper },
  { id: 'mercado', label: 'Mercado da Bola', icone: ArrowRightLeft },
  { id: 'futebol', label: 'Futebol Ao Vivo', icone: Radio },
  { id: 'elenco', label: 'Elenco', icone: Users },
  { id: 'torcida', label: 'Torcida & História', icone: Flame },
  { id: 'admin', label: 'Painel Admin', icone: Shield },
];

export function PortalNav({
  secaoAtiva,
  onSelectSecao,
  temJogoAoVivo = false,
}: PortalNavProps) {
  return (
    <nav
      aria-label="Seções do portal Radar Cruzmaltino"
      className="bg-[#0B0B0E] border-b border-[#27272A]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
          {ITENS_NAVEGACAO.map((item) => {
            const Icone = item.icone;
            const ativa = secaoAtiva === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSecao(item.id)}
                aria-current={ativa ? 'page' : undefined}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                  ativa
                    ? 'bg-[#DC2626] text-white shadow-sm'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'
                }`}
              >
                <Icone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'futebol' && temJogoAoVivo && (
                  <span
                    className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
                    title="Partida ao vivo"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
