import React from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { VideoSetorista } from '../types/vasco';

interface VideosSetoristasWidgetProps {
  videos: VideoSetorista[];
  carregando?: boolean;
}

export function VideosSetoristasWidget({
  videos,
  carregando = false,
}: VideosSetoristasWidgetProps) {
  return (
    <section
      aria-label="Últimos Vídeos dos Setoristas"
      className="bg-[#121215] border border-[#27272A] rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#27272A]">
        <h2 className="font-display text-lg font-bold tracking-wide text-[#FAFAFA] uppercase">
          Últimos Vídeos dos Setoristas
        </h2>
      </div>

      {carregando ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-12 rounded-md bg-[#18181B] animate-pulse"
            />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          Nenhum vídeo coletado até o momento. Novos vídeos da VascoTV e setoristas aparecerão aqui automaticamente.
        </p>
      ) : (
        <ul className="divide-y divide-[#27272A]/80">
          {videos.map((video) => (
            <li key={video.id} className="py-3 first:pt-0 last:pb-0">
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
              >
                <div className="mt-0.5 w-9 h-9 rounded-md bg-[#18181B] border border-[#27272A] group-hover:border-[#DC2626] group-hover:bg-[#DC2626]/15 flex items-center justify-center shrink-0 transition-colors">
                  <Play
                    className="w-4 h-4 text-[#DC2626] fill-[#DC2626]/20"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] font-semibold text-[#FAFAFA] group-hover:text-[#EAB308] leading-snug line-clamp-2 transition-colors mb-1">
                    {video.titulo}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-[#A1A1AA]">
                    <span className="font-medium text-[#D4D4D8] truncate">
                      {video.canal}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {video.duracao}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums shrink-0 text-[#71717A]">
                      {video.publicadoHa}
                    </span>
                    <ExternalLink
                      className="w-3 h-3 ml-auto text-[#71717A] group-hover:text-[#FAFAFA] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
