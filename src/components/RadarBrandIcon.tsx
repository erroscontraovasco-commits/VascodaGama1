import { VeracidadeStatus } from '../types/vasco';

export function RadarBrandIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#09090B" stroke="#FAFAFA" strokeWidth="2" />
      <circle cx="32" cy="32" r="21" stroke="#FAFAFA" strokeOpacity="0.28" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="12" stroke="#FAFAFA" strokeOpacity="0.4" strokeWidth="1.4" />
      <line x1="32" y1="5" x2="32" y2="59" stroke="#FAFAFA" strokeOpacity="0.2" strokeWidth="1.2" />
      <line x1="5" y1="32" x2="59" y2="32" stroke="#FAFAFA" strokeOpacity="0.2" strokeWidth="1.2" />
      <path d="M32 32L32 4A28 28 0 0 1 56.2 18L32 32Z" fill="#DC2626" fillOpacity="0.32" />
      <line x1="32" y1="32" x2="53.5" y2="19.5" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="44" cy="21" r="2.8" fill="#DC2626" />
      <circle cx="22" cy="41" r="2.2" fill="#FAFAFA" fillOpacity="0.85" />
      <circle cx="32" cy="32" r="3.2" fill="#FAFAFA" />
    </svg>
  );
}

export function VeracidadeStamp({ status }: { status: VeracidadeStatus }) {
  const styles: Record<VeracidadeStatus, string> = {
    Oficial: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    Apuração: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    Especulação: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider border rounded ${styles[status]}`}
    >
      {status}
    </span>
  );
}
