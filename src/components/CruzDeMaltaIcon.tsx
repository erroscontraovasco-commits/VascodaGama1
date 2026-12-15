import React from 'react';
import { VeracidadeStatus } from '../types/vasco';

export function CruzDeMaltaIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cruz Pátea / Cruz de Malta estilizada do Vasco da Gama */}
      <path
        d="M22 6H42L36.5 25.5L58 20V44L36.5 38.5L42 58H22L27.5 38.5L6 44V20L27.5 25.5L22 6Z"
        fill="#DC2626"
      />
      <path
        d="M32 23.5L34.5 29.5L40.5 32L34.5 34.5L32 40.5L29.5 34.5L23.5 32L29.5 29.5L32 23.5Z"
        fill="#09090B"
      />
    </svg>
  );
}

const STATUS_STYLES: Record<
  VeracidadeStatus,
  { text: string; bg: string; border: string; label: string }
> = {
  Oficial: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    label: 'OFICIAL',
  },
  Apuração: {
    text: 'text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30',
    label: 'APURAÇÃO',
  },
  Especulação: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    label: 'ESPECULAÇÃO',
  },
};

export function VeracidadeStamp({ status }: { status: VeracidadeStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold tracking-wider uppercase rounded border ${style.bg} ${style.text} ${style.border} whitespace-nowrap shrink-0`}
    >
      {style.label}
    </span>
  );
}
