import { CategoriaNoticia, TipoMidia } from '../types/vasco';
import { RadarBrandIcon } from './RadarBrandIcon';

interface ThematicMediaFallbackProps {
  categoria: Exclude<CategoriaNoticia, 'Todas'>;
  tipoMidia?: TipoMidia;
  compact?: boolean;
}

const SUBTITULO_TEMA: Record<Exclude<CategoriaNoticia, 'Todas'>, string> = {
  'Mercado da Bola': 'Mercado Cruzmaltino',
  'Futebol Profissional': 'Futebol Profissional',
  'Bastidores & SAF': 'Bastidores & SAF',
  'São Januário': 'Colina Histórica',
  Base: 'Meninos da Colina',
  Feminino: 'Futebol Feminino',
  Vídeos: 'Conteúdo em Vídeo',
};

export function ThematicMediaFallback({
  categoria,
  tipoMidia,
  compact = false,
}: ThematicMediaFallbackProps) {
  const rotulo =
    tipoMidia === 'Vídeo' && categoria !== 'Vídeos'
      ? `${SUBTITULO_TEMA[categoria]} · Vídeo`
      : SUBTITULO_TEMA[categoria];

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#141418] via-[#09090B] to-[#1D0F12] flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 225"
        className="absolute inset-0 w-full h-full opacity-20"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect
          x="24"
          y="20"
          width="352"
          height="185"
          rx="4"
          stroke="#FAFAFA"
          strokeWidth="1.2"
          fill="none"
        />
        <line
          x1="200"
          y1="20"
          x2="200"
          y2="205"
          stroke="#FAFAFA"
          strokeWidth="1.2"
        />
        <circle
          cx="200"
          cy="112.5"
          r="34"
          stroke="#DC2626"
          strokeWidth="1.2"
          fill="none"
        />
        <line
          x1="24"
          y1="205"
          x2="376"
          y2="20"
          stroke="#DC2626"
          strokeWidth="1.5"
          strokeOpacity="0.55"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center gap-1.5 px-3 text-center">
        <RadarBrandIcon
          className={compact ? 'w-8 h-8 opacity-90' : 'w-11 h-11 opacity-95'}
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#A1A1AA]">
          {rotulo}
        </span>
      </div>
    </div>
  );
}
