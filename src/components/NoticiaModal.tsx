import React, { useEffect, useState } from 'react';
import { Check, Clock, ExternalLink, Share2, X } from 'lucide-react';
import { Noticia } from '../types/vasco';
import { VeracidadeStamp } from './CruzDeMaltaIcon';

interface NoticiaModalProps {
  noticia: Noticia | null;
  onClose: () => void;
}

export function NoticiaModal({ noticia, onClose }: NoticiaModalProps) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setCopiado(false);
    if (!noticia) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [noticia, onClose]);

  if (!noticia) return null;

  const handleCopyWhatsApp = async () => {
    const texto = `*${noticia.titulo}*\n\n${noticia.resumo}\n\nFonte: ${noticia.fonte} (${noticia.status}) · via RADAR CRUZMALTINO`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2400);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo-noticia"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#121215] border border-[#27272A] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top stripe */}
        <div className="h-1 w-full bg-gradient-to-r from-[#DC2626] via-[#EAB308] to-transparent" />

        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <VeracidadeStamp status={noticia.status} />
              <span className="text-[#EAB308] font-semibold">{noticia.categoria}</span>
              <span className="text-[#52525B]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#D4D4D8] font-medium">{noticia.fonte}</span>
              <span className="text-[#52525B]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#A1A1AA] font-mono tabular-nums">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {noticia.tempoRelativo}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar leitura"
              className="p-1.5 rounded-md bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#3F3F46] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2
            id="modal-titulo-noticia"
            className="font-display text-2xl sm:text-3xl font-bold text-[#FAFAFA] leading-tight mb-4 text-balance"
          >
            {noticia.titulo}
          </h2>

          {noticia.imagemUrl && (
            <div className="mb-5 rounded-lg overflow-hidden border border-[#27272A] bg-[#09090B]">
              <img
                src={noticia.imagemUrl}
                alt={noticia.titulo}
                referrerPolicy="no-referrer"
                className="w-full h-56 sm:h-64 object-cover"
              />
            </div>
          )}

          <p className="text-[15px] font-medium text-[#E4E4E7] leading-relaxed mb-4 pb-4 border-b border-[#27272A]">
            {noticia.resumo}
          </p>

          <div className="space-y-4 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed mb-6">
            {noticia.conteudoCompleto.map((paragrafo, index) => (
              <p key={index}>{paragrafo}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-[#27272A] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
              {noticia.tags.map((tag, idx) => (
                <React.Fragment key={tag}>
                  <span>#{tag}</span>
                  {idx < noticia.tags.length - 1 && <span aria-hidden="true">·</span>}
                </React.Fragment>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                  copiado
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#18181B] border-[#27272A] text-[#FAFAFA] hover:border-emerald-500/40'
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
                    <span>Copiar para WhatsApp</span>
                  </>
                )}
              </button>

              <a
                href={noticia.urlFonte}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors"
              >
                <span>Ler na fonte original</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
