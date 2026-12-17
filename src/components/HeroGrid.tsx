import { useState } from 'react';
import { ArrowUpRight, Bookmark, Clock, Eye } from 'lucide-react';
import {
  construirSrcSetSePossivel,
  formatarDataHoraCurta,
} from '../services/noticiasService';
import { Noticia } from '../types/vasco';
import { HighlightText } from './HighlightText';
import { VeracidadeStamp } from './RadarBrandIcon';
import { ThematicMediaFallback } from './ThematicMediaFallback';

interface HeroGridProps {
  principal?: Noticia;
  secundaria1?: Noticia;
  secundaria2?: Noticia;
  termoBusca?: string;
  guardadosIds?: Set<string>;
  onToggleGuardar?: (noticia: Noticia) => void;
  onAbrirLeituraRapida?: (noticia: Noticia) => void;
}

function HeroPicture({
  noticia,
  sizes,
  className,
}: {
  noticia: Noticia;
  sizes: string;
  className: string;
}) {
  const [erroImagem, setErroImagem] = useState(false);
  const media = noticia.imagemMedia;

  if (erroImagem || (!media && !noticia.imagemUrl)) {
    return (
      <ThematicMediaFallback
        categoria={noticia.categoria}
        tipoMidia={noticia.tipoMidia}
      />
    );
  }

  if (media) {
    return (
      <picture className="w-full h-full block">
        <source type="image/avif" srcSet={media.avifSrcSet} sizes={sizes} />
        <source type="image/webp" srcSet={media.webpSrcSet} sizes={sizes} />
        <img
          src={media.fallbackSrc}
          srcSet={media.jpgSrcSet}
          sizes={sizes}
          alt={noticia.titulo}
          width={media.width}
          height={media.height}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setErroImagem(true)}
          className={className}
        />
      </picture>
    );
  }

  const srcSetRemoto = construirSrcSetSePossivel(noticia.imagemUrl);

  return (
    <img
      src={noticia.imagemUrl}
      srcSet={srcSetRemoto}
      sizes={srcSetRemoto ? sizes : undefined}
      alt={noticia.titulo}
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setErroImagem(true)}
      className={className}
    />
  );
}

export function HeroGrid({
  principal,
  secundaria1,
  secundaria2,
  termoBusca,
  guardadosIds,
  onToggleGuardar,
  onAbrirLeituraRapida,
}: HeroGridProps) {
  if (!principal && !secundaria1 && !secundaria2) {
    return null;
  }

  return (
    <section aria-label="Destaques do dia" className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Manchete Principal à Esquerda */}
        {principal && (
          <article className="lg:col-span-7 group relative flex flex-col justify-end min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] rounded-xl overflow-hidden bg-[#121215] border border-[#27272A] hover:border-[#DC2626]/60 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-[#18181B] via-[#09090B] to-[#1C1214]">
              <HeroPicture
                noticia={principal}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="w-full h-full object-cover object-center opacity-85 group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/75 to-black/20" />
            </div>

            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#DC2626] via-[#FAFAFA] to-transparent" />

            {(principal.creditoImagem || !principal.imagemMedia) && (
              <span className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded bg-black/70 text-[#E4E4E7] font-mono text-[10px] pointer-events-none">
                Foto: {principal.creditoImagem || principal.fonte}
              </span>
            )}

            <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <VeracidadeStamp status={principal.status} />
                <span className="text-[#FAFAFA] font-semibold tracking-wide uppercase">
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
                  {principal.dataHoraFormatada || formatarDataHoraCurta(principal.publicadoEm)} ({principal.tempoRelativo})
                </span>
              </div>

              <a
                href={principal.urlFonte}
                target="_blank"
                rel="noopener noreferrer"
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
              >
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAFAFA] leading-[1.08] tracking-tight text-balance group-hover:text-white">
                  <HighlightText texto={principal.titulo} termo={termoBusca} />
                </h1>

                <p className="mt-2.5 text-sm sm:text-[15px] text-[#D4D4D8] leading-relaxed line-clamp-2 max-w-2xl">
                  <HighlightText texto={principal.resumo} termo={termoBusca} />
                </p>
              </a>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <a
                  href={principal.urlFonte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors"
                >
                  <span>Ler na fonte</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                {onAbrirLeituraRapida && (
                  <button
                    type="button"
                    onClick={() => onAbrirLeituraRapida(principal)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#18181B]/90 border border-[#27272A] hover:border-[#FAFAFA]/40 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Leitura rápida</span>
                  </button>
                )}

                {onToggleGuardar && (
                  <button
                    type="button"
                    onClick={() => onToggleGuardar(principal)}
                    aria-pressed={guardadosIds?.has(principal.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#18181B]/90 border border-[#27272A] hover:border-[#DC2626]/60 text-xs font-medium text-[#D4D4D8] hover:text-white transition-colors cursor-pointer"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        guardadosIds?.has(principal.id)
                          ? 'fill-[#DC2626] text-[#DC2626]'
                          : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>{guardadosIds?.has(principal.id) ? 'Guardado' : 'Guardar'}</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        )}

        {/* 2 Manchetes Secundárias Empilhadas à Direita */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          {secundaria1 && (
            <article className="flex-1 group relative flex flex-col justify-between p-5 sm:p-6 rounded-xl bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] overflow-hidden transition-colors">
              {secundaria1.imagemUrl ? (
                <div className="absolute inset-0">
                  <HeroPicture
                    noticia={secundaria1}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="w-full h-full object-cover object-center opacity-35 group-hover:opacity-45 group-hover:scale-[1.02] transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/85 to-[#09090B]/55" />
                  <span className="absolute top-2.5 right-2.5 z-10 px-1.5 py-0.5 rounded bg-black/70 text-[#E4E4E7] font-mono text-[10px] pointer-events-none">
                    Foto: {secundaria1.creditoImagem || secundaria1.fonte}
                  </span>
                </div>
              ) : (
                <div
                  className="absolute right-0 top-0 bottom-0 w-44 opacity-[0.07] pointer-events-none"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 180 180" className="w-full h-full">
                    <circle cx="140" cy="90" r="70" stroke="#FAFAFA" strokeWidth="1.5" fill="none" />
                    <circle cx="140" cy="90" r="44" stroke="#DC2626" strokeWidth="1.5" fill="none" />
                    <line x1="70" y1="90" x2="180" y2="90" stroke="#FAFAFA" strokeWidth="1" />
                  </svg>
                </div>
              )}

              <div className="relative z-10 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <VeracidadeStamp status={secundaria1.status} />
                  <span className="text-[#A1A1AA] font-medium">{secundaria1.categoria}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A1AA] font-mono tabular-nums">
                    {secundaria1.dataHoraFormatada || formatarDataHoraCurta(secundaria1.publicadoEm)}
                  </span>
                </div>

                <a
                  href={secundaria1.urlFonte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
                >
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAFAFA] leading-[1.14] text-balance group-hover:text-[#DC2626] transition-colors">
                    <HighlightText texto={secundaria1.titulo} termo={termoBusca} />
                  </h2>

                  <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed line-clamp-2">
                    <HighlightText texto={secundaria1.resumo} termo={termoBusca} />
                  </p>
                </a>
              </div>

              <div className="relative z-10 pt-3 mt-3 border-t border-[#27272A]/80 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D4D4D8] truncate">{secundaria1.fonte}</span>
                <div className="flex items-center gap-2 shrink-0">
                  {onAbrirLeituraRapida && (
                    <button
                      type="button"
                      onClick={() => onAbrirLeituraRapida(secundaria1)}
                      className="text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                    >
                      Leitura rápida
                    </button>
                  )}
                  <a
                    href={secundaria1.urlFonte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#FAFAFA] hover:text-[#DC2626] font-semibold"
                  >
                    Fonte
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          )}

          {secundaria2 && (
            <article className="flex-1 group relative flex flex-col justify-end min-h-[200px] p-5 sm:p-6 rounded-xl bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] overflow-hidden transition-colors">
              {(secundaria2.imagemMedia || secundaria2.imagemUrl) && (
                <div className="absolute inset-0">
                  <HeroPicture
                    noticia={secundaria2}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="w-full h-full object-cover object-center opacity-45 group-hover:opacity-55 group-hover:scale-[1.02] transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/85 to-[#09090B]/40" />
                  {(secundaria2.creditoImagem || !secundaria2.imagemMedia) && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-1.5 py-0.5 rounded bg-black/70 text-[#E4E4E7] font-mono text-[10px] pointer-events-none">
                      Foto: {secundaria2.creditoImagem || secundaria2.fonte}
                    </span>
                  )}
                </div>
              )}

              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <VeracidadeStamp status={secundaria2.status} />
                  <span className="text-[#FAFAFA] font-medium">{secundaria2.categoria}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#D4D4D8]">{secundaria2.fonte}</span>
                  <span className="text-[#52525B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A1AA] font-mono tabular-nums">
                    {secundaria2.dataHoraFormatada || formatarDataHoraCurta(secundaria2.publicadoEm)}
                  </span>
                </div>

                <a
                  href={secundaria2.urlFonte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
                >
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAFAFA] leading-[1.14] text-balance group-hover:text-white">
                    <HighlightText texto={secundaria2.titulo} termo={termoBusca} />
                  </h2>

                  <p className="mt-1.5 text-sm text-[#D4D4D8] leading-relaxed line-clamp-2">
                    <HighlightText texto={secundaria2.resumo} termo={termoBusca} />
                  </p>
                </a>

                <div className="pt-1 flex items-center justify-end gap-3 text-xs">
                  {onAbrirLeituraRapida && (
                    <button
                      type="button"
                      onClick={() => onAbrirLeituraRapida(secundaria2)}
                      className="text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                    >
                      Leitura rápida
                    </button>
                  )}
                  <a
                    href={secundaria2.urlFonte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#FAFAFA] hover:text-[#DC2626] font-semibold"
                  >
                    Fonte
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
