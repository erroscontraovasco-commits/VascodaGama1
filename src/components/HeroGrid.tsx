import React from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { Noticia } from '../types/vasco';
import { VeracidadeStamp } from './CruzDeMaltaIcon';

interface HeroGridProps {
  principal?: Noticia;
  secundaria1?: Noticia;
  secundaria2?: Noticia;
  onSelectNoticia: (noticia: Noticia) => void;
}

export function HeroGrid({
  principal,
  secundaria1,
  secundaria2,
  onSelectNoticia,
}: HeroGridProps) {
  if (!principal && !secundaria1 && !secundaria2) {
    return null;
  }

  return (
    <section aria-label="Destaques do dia" className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Manchete Principal à Esquerda */}
        {principal && (
          <article
            onClick={() => onSelectNoticia(principal)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectNoticia(principal);
              }
            }}
            className="lg:col-span-7 group relative flex flex-col justify-end min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] rounded-xl overflow-hidden bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          >
            {/* Imagem ou Fallback Temático de Estádio */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#18181B] via-[#09090B] to-[#1C1214]">
              {principal.imagemUrl ? (
                <img
                  src={principal.imagemUrl}
                  alt={principal.titulo}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center opacity-85 group-hover:scale-[1.02] transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center opacity-20">
                  <svg viewBox="0 0 400 240" className="w-full h-full" aria-hidden="true">
                    <rect x="40" y="30" width="320" height="180" stroke="#FAFAFA" strokeWidth="1.5" fill="none" />
                    <line x1="200" y1="30" x2="200" y2="210" stroke="#FAFAFA" strokeWidth="1.5" />
                    <circle cx="200" cy="120" r="36" stroke="#FAFAFA" strokeWidth="1.5" fill="none" />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/75 to-black/20" />
            </div>

            {/* Faixa diagonal sutil no topo */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#DC2626] via-[#EAB308] to-transparent" />

            <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <VeracidadeStamp status={principal.status} />
                <span className="text-[#EAB308] font-semibold tracking-wide uppercase">
                  {principal.categoria}
                </span>
                <span className="text-[#71717A]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#D4D4D8] font-medium">{principal.fonte}</span>
                <span className="text-[#71717A]" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#A1A1AA] font-mono tabular-nums">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  {principal.tempoRelativo}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAFAFA] leading-[1.08] tracking-tight text-balance group-hover:text-white">
                {principal.titulo}
              </h1>

              <p className="text-sm sm:text-[15px] text-[#D4D4D8] leading-relaxed line-clamp-2 max-w-2xl">
                {principal.resumo}
              </p>

              <div className="pt-1 flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAB308] group-hover:underline">
                  Ler matéria completa
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </article>
        )}

        {/* 2 Manchetes Secundárias Empilhadas à Direita */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          {secundaria1 && (
            <article
              onClick={() => onSelectNoticia(secundaria1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNoticia(secundaria1);
                }
              }}
              className="flex-1 group relative flex flex-col justify-between p-5 sm:p-6 rounded-xl bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] overflow-hidden transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              {/* Subtle geometric pitch/radar pattern on right */}
              <div
                className="absolute right-0 top-0 bottom-0 w-44 opacity-[0.07] pointer-events-none"
                aria-hidden="true"
              >
                <svg viewBox="0 0 180 180" className="w-full h-full">
                  <circle cx="140" cy="90" r="70" stroke="#EAB308" strokeWidth="1.5" fill="none" />
                  <circle cx="140" cy="90" r="44" stroke="#DC2626" strokeWidth="1.5" fill="none" />
                  <line x1="70" y1="90" x2="180" y2="90" stroke="#FAFAFA" strokeWidth="1" />
                </svg>
              </div>

              <div className="relative z-10 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <VeracidadeStamp status={secundaria1.status} />
                  <span className="text-[#A1A1AA] font-medium">{secundaria1.categoria}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A1AA] font-mono tabular-nums">
                    {secundaria1.tempoRelativo}
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAFAFA] leading-[1.14] text-balance group-hover:text-[#EAB308] transition-colors">
                  {secundaria1.titulo}
                </h2>

                <p className="text-sm text-[#A1A1AA] leading-relaxed line-clamp-2">
                  {secundaria1.resumo}
                </p>
              </div>

              <div className="relative z-10 pt-3 mt-3 border-t border-[#27272A]/80 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#D4D4D8]">{secundaria1.fonte}</span>
                <span className="inline-flex items-center gap-1 text-[#A1A1AA] group-hover:text-[#FAFAFA]">
                  Abrir apuração
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </article>
          )}

          {secundaria2 && (
            <article
              onClick={() => onSelectNoticia(secundaria2)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNoticia(secundaria2);
                }
              }}
              className="flex-1 group relative flex flex-col justify-end min-h-[200px] p-5 sm:p-6 rounded-xl bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] overflow-hidden transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              {secundaria2.imagemUrl && (
                <div className="absolute inset-0">
                  <img
                    src={secundaria2.imagemUrl}
                    alt={secundaria2.titulo}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-45 group-hover:opacity-55 group-hover:scale-[1.02] transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/85 to-[#09090B]/40" />
                </div>
              )}

              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <VeracidadeStamp status={secundaria2.status} />
                  <span className="text-[#EAB308] font-medium">{secundaria2.categoria}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#D4D4D8]">{secundaria2.fonte}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A1AA] font-mono tabular-nums">
                    {secundaria2.tempoRelativo}
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAFAFA] leading-[1.14] text-balance group-hover:text-white">
                  {secundaria2.titulo}
                </h2>

                <p className="text-sm text-[#D4D4D8] leading-relaxed line-clamp-2">
                  {secundaria2.resumo}
                </p>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
