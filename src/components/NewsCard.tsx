import React, { useState } from 'react';
import { Check, ExternalLink, FileText, PlayCircle, Share2 } from 'lucide-react';
import { Noticia } from '../types/vasco';
import { VeracidadeStamp } from './CruzDeMaltaIcon';

interface NewsCardProps {
  noticia: Noticia;
  onSelectNoticia: (noticia: Noticia) => void;
}

export function NewsCard({ noticia, onSelectNoticia }: NewsCardProps) {
  const [copiado, setCopiado] = useState(false);

  const handleShareWhatsApp = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const textoFormatado = `*${noticia.titulo}*\n\n${noticia.resumo}\n\nFonte: ${noticia.fonte} (${noticia.status}) · via RADAR CRUZMALTINO`;

    try {
      await navigator.clipboard.writeText(textoFormatado);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2400);
    } catch {
      // Fallback para navegadores sem permissão de clipboard
      const textarea = document.createElement('textarea');
      textarea.value = textoFormatado;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2400);
    }
  };

  return (
    <article className="bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] rounded-xl p-5 transition-colors duration-150">
      {/* Metadados superiores sem bloat de pílulas */}
      <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
        <VeracidadeStamp status={noticia.status} />
        <span className="text-[#FAFAFA] font-medium">{noticia.categoria}</span>
        <span className="text-[#52525B]" aria-hidden="true">
          ·
        </span>
        <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
          {noticia.tipoMidia === 'Vídeo' ? (
            <PlayCircle className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
          ) : (
            <FileText className="w-3.5 h-3.5 text-[#71717A]" aria-hidden="true" />
          )}
          <span>{noticia.tipoMidia}</span>
          {noticia.duracaoVideo && (
            <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
              ({noticia.duracaoVideo})
            </span>
          )}
        </span>
      </div>

      {/* Título limpo e clicável */}
      <h3 className="mb-2">
        <button
          type="button"
          onClick={() => onSelectNoticia(noticia)}
          className="text-left font-display text-xl sm:text-[23px] font-bold text-[#FAFAFA] hover:text-[#EAB308] leading-[1.18] tracking-tight transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
        >
          {noticia.titulo}
        </button>
      </h3>

      {/* Resumo objetivo */}
      <p className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed mb-4">
        {noticia.resumo}
      </p>

      {/* Rodapé com fonte, horário e ações */}
      <div className="pt-3.5 border-t border-[#27272A]/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#FAFAFA]">{noticia.fonte}</span>
          <span className="text-[#52525B]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-[#A1A1AA] tabular-nums">
            {noticia.tempoRelativo}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              copiado
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-[#18181B] border-[#27272A] text-[#D4D4D8] hover:border-emerald-500/40 hover:text-emerald-300'
            }`}
          >
            {copiado ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Compartilhar no WhatsApp</span>
              </>
            )}
          </button>

          <a
            href={noticia.urlFonte}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#18181B] border border-[#27272A] text-[#FAFAFA] hover:border-[#DC2626] hover:text-[#FAFAFA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          >
            <span>Ler na fonte</span>
            <ExternalLink className="w-3 h-3 text-[#A1A1AA]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
