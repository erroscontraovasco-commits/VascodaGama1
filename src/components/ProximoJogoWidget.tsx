import React from 'react';
import { Calendar, MapPin, Tv } from 'lucide-react';
import { ProximoJogo } from '../types/vasco';
import { CruzDeMaltaIcon } from './CruzDeMaltaIcon';

interface ProximoJogoWidgetProps {
  jogo: ProximoJogo | null;
}

export function ProximoJogoWidget({ jogo }: ProximoJogoWidgetProps) {
  if (!jogo) return null;

  return (
    <section
      aria-label="Próximo Jogo do Vasco"
      className="bg-[#121215] border border-[#27272A] rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#27272A]">
        <h2 className="font-display text-lg font-bold tracking-wide text-[#FAFAFA] uppercase">
          Próximo Jogo
        </h2>
        <span className="text-[11px] font-mono text-[#EAB308] uppercase">
          {jogo.rodada}
        </span>
      </div>

      <p className="text-xs font-medium text-[#A1A1AA] mb-4">{jogo.competicao}</p>

      {/* Confronto */}
      <div className="flex items-center justify-between gap-3 py-3 px-3.5 rounded-lg bg-[#09090B] border border-[#27272A] mb-4">
        <div className="flex flex-col items-center text-center flex-1 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center mb-1.5">
            {jogo.vascoMandante ? (
              <CruzDeMaltaIcon className="w-6 h-6" />
            ) : (
              <span className="font-display text-xs font-bold text-[#A1A1AA]">ADV</span>
            )}
          </div>
          <span className="text-xs sm:text-[13px] font-bold text-[#FAFAFA] leading-tight">
            {jogo.mandante}
          </span>
        </div>

        <div className="flex flex-col items-center px-2 shrink-0">
          <span className="font-display text-sm font-bold text-[#DC2626] tracking-widest">
            VS
          </span>
          <span className="font-mono text-xs font-semibold text-[#FAFAFA] mt-1 tabular-nums">
            {jogo.horario}
          </span>
        </div>

        <div className="flex flex-col items-center text-center flex-1 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center mb-1.5">
            {!jogo.vascoMandante ? (
              <CruzDeMaltaIcon className="w-6 h-6" />
            ) : (
              <span className="font-display text-xs font-bold text-[#A1A1AA]">NIG</span>
            )}
          </div>
          <span className="text-xs sm:text-[13px] font-bold text-[#FAFAFA] leading-tight">
            {jogo.visitante}
          </span>
        </div>
      </div>

      {/* Detalhes da partida */}
      <dl className="space-y-2 text-xs">
        <div className="flex items-center gap-2 text-[#D4D4D8]">
          <Calendar className="w-3.5 h-3.5 text-[#A1A1AA] shrink-0" aria-hidden="true" />
          <dt className="sr-only">Data e horário</dt>
          <dd className="font-mono tabular-nums">
            {jogo.dataFormatada} · {jogo.horario}
          </dd>
        </div>
        <div className="flex items-center gap-2 text-[#D4D4D8]">
          <MapPin className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
          <dt className="sr-only">Estádio</dt>
          <dd>{jogo.estadio}</dd>
        </div>
        <div className="flex items-center gap-2 text-[#A1A1AA]">
          <Tv className="w-3.5 h-3.5 text-[#EAB308] shrink-0" aria-hidden="true" />
          <dt className="sr-only">Transmissão</dt>
          <dd>{jogo.transmissao}</dd>
        </div>
      </dl>
    </section>
  );
}
