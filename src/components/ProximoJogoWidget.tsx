import { AlertCircle, Calendar, MapPin, RefreshCw, Tv } from 'lucide-react';
import { ProximoJogo } from '../types/vasco';
import { EscudoClube } from './EscudoClube';

interface ProximoJogoWidgetProps {
  jogo: ProximoJogo | null;
  carregando: boolean;
  erro?: string | null;
  onRetry?: () => void;
}

export function ProximoJogoWidget({
  jogo,
  carregando,
  erro,
  onRetry,
}: ProximoJogoWidgetProps) {
  return (
    <section
      aria-label="Próximo Jogo do Vasco"
      className="bg-[#121215] border border-[#27272A] rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#27272A]">
        <h2 className="font-display text-lg font-bold tracking-wide text-[#FAFAFA] uppercase">
          Próximo Jogo
        </h2>
        {jogo && (
          <span className="text-[11px] font-mono text-[#EAB308] uppercase">
            {jogo.status === 'ao_vivo' ? 'AO VIVO · ' : ''}
            {jogo.rodada}
          </span>
        )}
      </div>

      {carregando ? (
        <div className="space-y-3" aria-busy="true" aria-label="Carregando próximo jogo">
          <div className="h-4 w-40 rounded bg-[#18181B] animate-pulse" />
          <div className="h-20 rounded-lg bg-[#18181B] animate-pulse" />
          <div className="h-14 rounded bg-[#18181B] animate-pulse" />
        </div>
      ) : erro ? (
        <div
          role="alert"
          className="rounded-lg bg-[#09090B] border border-[#DC2626]/35 p-4 text-xs"
        >
          <div className="flex items-start gap-2 text-[#FAFAFA] mb-2">
            <AlertCircle
              className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[#D4D4D8] leading-relaxed">{erro}</p>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-[#FAFAFA] font-medium transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          )}
        </div>
      ) : !jogo ? (
        <p className="text-xs text-[#A1A1AA] py-3 text-center">
          Nenhum jogo agendado cadastrado na tabela &quot;jogos&quot; no momento.
        </p>
      ) : (
        <>
          <p className="text-xs font-medium text-[#A1A1AA] mb-4">{jogo.competicao}</p>

          {/* Confronto */}
          <div className="flex items-center justify-between gap-3 py-3 px-3.5 rounded-lg bg-[#09090B] border border-[#27272A] mb-4">
            <div className="flex flex-col items-center text-center flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center mb-1.5 overflow-hidden">
                <EscudoClube nome={jogo.mandante} tamanhoPx={28} />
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
              <div className="w-10 h-10 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center mb-1.5 overflow-hidden">
                <EscudoClube nome={jogo.visitante} tamanhoPx={28} />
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
        </>
      )}
    </section>
  );
}
