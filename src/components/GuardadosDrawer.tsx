import { Bookmark, ExternalLink, Eye, Trash2, X } from 'lucide-react';
import { formatarDataHoraCurta } from '../services/noticiasService';
import { Noticia } from '../types/vasco';
import { VeracidadeStamp } from './RadarBrandIcon';

interface GuardadosDrawerProps {
  aberto: boolean;
  noticias: Noticia[];
  onClose: () => void;
  onRemover: (id: string) => void;
  onLimparTodos: () => void;
  onAbrirLeituraRapida: (noticia: Noticia) => void;
}

export function GuardadosDrawer({
  aberto,
  noticias,
  onClose,
  onRemover,
  onLimparTodos,
  onAbrirLeituraRapida,
}: GuardadosDrawerProps) {
  if (!aberto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notícias guardadas para ler depois"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#121215] border-l border-[#27272A] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#27272A]">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#DC2626] fill-[#DC2626]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FAFAFA]">
              Guardados ({noticias.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {noticias.length > 0 && (
              <button
                type="button"
                onClick={onLimparTodos}
                className="text-xs text-[#A1A1AA] hover:text-[#DC2626] transition-colors cursor-pointer"
              >
                Limpar tudo
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar lista de guardados"
              className="p-1.5 rounded-md text-[#A1A1AA] hover:text-white hover:bg-[#18181B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {noticias.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Bookmark className="w-8 h-8 text-[#52525B] mx-auto mb-3" aria-hidden="true" />
              <p className="font-display text-lg font-bold text-[#FAFAFA] mb-1">
                Nenhuma matéria guardada
              </p>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Clique em &quot;Guardar&quot; em qualquer notícia do portal para salvá-la neste dispositivo e ler quando quiser.
              </p>
            </div>
          ) : (
            noticias.map((item) => (
              <article
                key={item.id}
                className="p-4 rounded-lg bg-[#09090B] border border-[#27272A] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <VeracidadeStamp status={item.status} />
                  <span className="font-mono text-[#71717A] tabular-nums">
                    {item.dataHoraFormatada || formatarDataHoraCurta(item.publicadoEm)}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#FAFAFA] leading-snug">
                  {item.titulo}
                </h3>

                <p className="text-xs text-[#A1A1AA] line-clamp-2">{item.resumo}</p>

                <div className="pt-2 border-t border-[#27272A]/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onAbrirLeituraRapida(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D4D4D8] hover:text-white cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Leitura rápida</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={item.urlFonte}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline"
                    >
                      <span>Fonte</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onRemover(item.id)}
                      aria-label={`Remover ${item.titulo} dos guardados`}
                      className="p-1 text-[#71717A] hover:text-[#DC2626] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
