import { useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  PlayCircle,
  Share2,
} from 'lucide-react';
import {
  construirSrcSetSePossivel,
  formatarDataHoraCurta,
} from '../services/noticiasService';
import { Noticia } from '../types/vasco';
import { HighlightText } from './HighlightText';
import { VeracidadeStamp } from './RadarBrandIcon';
import { ThematicMediaFallback } from './ThematicMediaFallback';

interface NewsCardProps {
  noticia: Noticia;
  termoBusca?: string;
  modoResumoRapido?: boolean;
  guardada?: boolean;
  onToggleGuardar?: (noticia: Noticia) => void;
  onAbrirLeituraRapida?: (noticia: Noticia) => void;
}

export function NewsCard({
  noticia,
  termoBusca,
  modoResumoRapido = false,
  guardada = false,
  onToggleGuardar,
  onAbrirLeituraRapida,
}: NewsCardProps) {
  const [copiado, setCopiado] = useState(false);
  const [erroImagem, setErroImagem] = useState(false);

  const exibirImagemReal = Boolean(noticia.imagemUrl) && !erroImagem;
  const credito = noticia.creditoImagem || noticia.fonte;
  const srcSet = exibirImagemReal
    ? construirSrcSetSePossivel(noticia.imagemUrl)
    : undefined;
  const dataHora = noticia.dataHoraFormatada || formatarDataHoraCurta(noticia.publicadoEm);

  const handleShareWhatsApp = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const textoFormatado = `*${noticia.titulo}*\n\n${noticia.resumo}\n\nFonte: ${noticia.fonte} (${noticia.status}) · ${noticia.urlFonte}`;

    try {
      await navigator.clipboard.writeText(textoFormatado);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2400);
    } catch {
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

  if (modoResumoRapido) {
    return (
      <article className="bg-[#121215] border border-[#27272A] hover:border-[#DC2626]/50 rounded-lg px-4 py-3.5 transition-colors duration-150">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <VeracidadeStamp status={noticia.status} />
            <span className="text-[#FAFAFA] font-medium">{noticia.categoria}</span>
            <span className="text-[#52525B]" aria-hidden="true">·</span>
            <span className="text-[#A1A1AA]">{noticia.fonte}</span>
          </div>
          <span className="font-mono text-[#A1A1AA] tabular-nums">
            {dataHora} ({noticia.tempoRelativo})
          </span>
        </div>

        <a
          href={noticia.urlFonte}
          target="_blank"
          rel="noopener noreferrer"
          className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
        >
          <h3 className="font-display text-lg font-bold text-[#FAFAFA] group-hover:text-[#DC2626] leading-snug transition-colors mb-1">
            <HighlightText texto={noticia.titulo} termo={termoBusca} />
          </h3>
          <p className="text-xs sm:text-sm text-[#A1A1AA] line-clamp-2 leading-relaxed">
            <HighlightText texto={noticia.resumo} termo={termoBusca} />
          </p>
        </a>

        <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
          {onToggleGuardar && (
            <button
              type="button"
              onClick={() => onToggleGuardar(noticia)}
              aria-pressed={guardada}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                guardada
                  ? 'bg-[#DC2626]/15 border-[#DC2626]/50 text-[#FAFAFA]'
                  : 'bg-[#18181B] border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              <Bookmark
                className={`w-3 h-3 ${guardada ? 'fill-[#DC2626] text-[#DC2626]' : ''}`}
                aria-hidden="true"
              />
              <span>{guardada ? 'Guardado' : 'Guardar'}</span>
            </button>
          )}
          {onAbrirLeituraRapida && (
            <button
              type="button"
              onClick={() => onAbrirLeituraRapida(noticia)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium bg-[#18181B] border border-[#27272A] text-[#D4D4D8] hover:border-[#FAFAFA]/40 hover:text-white transition-colors cursor-pointer"
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              <span>Leitura rápida</span>
            </button>
          )}
          <a
            href={noticia.urlFonte}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-[#18181B] border border-[#27272A] text-[#FAFAFA] hover:border-[#DC2626] transition-colors"
          >
            <span>Fonte</span>
            <ExternalLink className="w-3 h-3 text-[#A1A1AA]" aria-hidden="true" />
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-[#121215] border border-[#27272A] hover:border-[#3F3F46] rounded-xl p-5 transition-colors duration-150">
      {/* Metadados superiores */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
        <div className="flex flex-wrap items-center gap-2">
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

        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#A1A1AA] tabular-nums">
          <Clock className="w-3 h-3 text-[#71717A]" aria-hidden="true" />
          {dataHora}
        </span>
      </div>

      {/* Área principal clicável abrindo url_fonte em nova aba */}
      <a
        href={noticia.urlFonte}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col sm:flex-row gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded mb-4"
      >
        <div className="relative w-full sm:w-52 md:w-56 aspect-video shrink-0 rounded-lg overflow-hidden border border-[#27272A] bg-[#09090B]">
          {exibirImagemReal ? (
            <>
              <img
                src={noticia.imagemUrl}
                srcSet={srcSet}
                sizes="(max-width: 640px) 100vw, 224px"
                alt={noticia.titulo}
                width={640}
                height={360}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setErroImagem(true)}
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
              />
              <span className="absolute bottom-1.5 right-1.5 max-w-[90%] truncate px-1.5 py-0.5 rounded bg-black/75 text-[#E4E4E7] font-mono text-[10px] leading-tight pointer-events-none">
                Foto: {credito}
              </span>
            </>
          ) : (
            <ThematicMediaFallback
              categoria={noticia.categoria}
              tipoMidia={noticia.tipoMidia}
              compact
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="mb-2 font-display text-xl sm:text-[23px] font-bold text-[#FAFAFA] group-hover:text-[#DC2626] leading-[1.18] tracking-tight transition-colors">
            <HighlightText texto={noticia.titulo} termo={termoBusca} />
          </h3>

          <p className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed">
            <HighlightText texto={noticia.resumo} termo={termoBusca} />
          </p>
        </div>
      </a>

      {/* Rodapé com fonte, horário e ações */}
      <div className="pt-3.5 border-t border-[#27272A]/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#FAFAFA]">
            <HighlightText texto={noticia.fonte} termo={termoBusca} />
          </span>
          <span className="text-[#52525B]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-[#A1A1AA] tabular-nums">
            {noticia.tempoRelativo}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleGuardar && (
            <button
              type="button"
              onClick={() => onToggleGuardar(noticia)}
              aria-pressed={guardada}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                guardada
                  ? 'bg-[#DC2626]/15 border-[#DC2626]/50 text-[#FAFAFA]'
                  : 'bg-[#18181B] border-[#27272A] text-[#D4D4D8] hover:border-[#DC2626]/50 hover:text-white'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${guardada ? 'fill-[#DC2626] text-[#DC2626]' : ''}`}
                aria-hidden="true"
              />
              <span>{guardada ? 'Guardado' : 'Guardar'}</span>
            </button>
          )}

          {onAbrirLeituraRapida && (
            <button
              type="button"
              onClick={() => onAbrirLeituraRapida(noticia)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#18181B] border border-[#27272A] text-[#D4D4D8] hover:border-[#FAFAFA]/40 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Leitura rápida</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShareWhatsApp}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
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
                <span>WhatsApp</span>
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
