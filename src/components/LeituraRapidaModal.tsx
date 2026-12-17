import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MessageSquare,
  Send,
  Share2,
  X,
} from 'lucide-react';
import {
  fetchComentariosNoticia,
  formatarDataHoraCurta,
  publicarComentarioNoticia,
} from '../services/noticiasService';
import { ComentarioNoticia, Noticia } from '../types/vasco';
import { VeracidadeStamp } from './RadarBrandIcon';
import { ThematicMediaFallback } from './ThematicMediaFallback';

interface LeituraRapidaModalProps {
  noticia: Noticia | null;
  guardada: boolean;
  onToggleGuardar: (noticia: Noticia) => void;
  onClose: () => void;
}

export function LeituraRapidaModal({
  noticia,
  guardada,
  onToggleGuardar,
  onClose,
}: LeituraRapidaModalProps) {
  const [erroImagem, setErroImagem] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const [comentarios, setComentarios] = useState<ComentarioNoticia[]>([]);
  const [carregandoComentarios, setCarregandoComentarios] = useState(false);
  const [erroComentarios, setErroComentarios] = useState<string | null>(null);
  const [autorNome, setAutorNome] = useState('');
  const [conteudoComentario, setConteudoComentario] = useState('');
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [feedbackEnvio, setFeedbackEnvio] = useState<string | null>(null);

  useEffect(() => {
    setErroImagem(false);
    setCopiado(false);
    setFeedbackEnvio(null);
    if (!noticia) return;

    let cancelado = false;
    setCarregandoComentarios(true);
    setErroComentarios(null);
    void fetchComentariosNoticia(noticia.id).then((res) => {
      if (cancelado) return;
      setComentarios(res.itens);
      setErroComentarios(res.erro ?? null);
      setCarregandoComentarios(false);
    });

    return () => {
      cancelado = true;
    };
  }, [noticia]);

  useEffect(() => {
    if (!noticia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [noticia, onClose]);

  if (!noticia) return null;

  const exibirImagemReal = Boolean(noticia.imagemUrl) && !erroImagem;
  const credito = noticia.creditoImagem || noticia.fonte;
  const dataHora = noticia.dataHoraFormatada || formatarDataHoraCurta(noticia.publicadoEm);

  const textoCompartilhar = `${noticia.titulo} — via Radar Cruzmaltino`;
  const urlWhatsApp = `https://wa.me/?text=${encodeURIComponent(
    `${textoCompartilhar}\n${noticia.urlFonte}`
  )}`;
  const urlTwitterX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    textoCompartilhar
  )}&url=${encodeURIComponent(noticia.urlFonte)}`;

  const handleCopiarLink = async () => {
    try {
      await navigator.clipboard.writeText(noticia.urlFonte);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  const handleEnviarComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviandoComentario) return;
    setEnviandoComentario(true);
    setFeedbackEnvio(null);

    const res = await publicarComentarioNoticia(
      noticia.id,
      autorNome,
      conteudoComentario
    );

    if (res.ok) {
      setConteudoComentario('');
      setFeedbackEnvio('Comentário publicado!');
      const recarregado = await fetchComentariosNoticia(noticia.id);
      setComentarios(recarregado.itens);
    } else {
      setFeedbackEnvio(res.erro ?? 'Não foi possível enviar o comentário.');
    }
    setEnviandoComentario(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leitura-rapida-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#121215] border border-[#27272A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#121215]/95 backdrop-blur border-b border-[#27272A]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <VeracidadeStamp status={noticia.status} />
            <span className="font-semibold text-[#FAFAFA]">{noticia.categoria}</span>
            <span className="text-[#52525B]" aria-hidden="true">·</span>
            <span className="text-[#A1A1AA]">{noticia.fonte}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar leitura rápida"
            className="p-1.5 rounded-md text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#27272A] bg-[#09090B]">
            {exibirImagemReal ? (
              <>
                <img
                  src={noticia.imagemUrl}
                  alt={noticia.titulo}
                  width={960}
                  height={540}
                  referrerPolicy="no-referrer"
                  onError={() => setErroImagem(true)}
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-[#E4E4E7] font-mono text-[10px]">
                  Foto: {credito}
                </span>
              </>
            ) : (
              <ThematicMediaFallback
                categoria={noticia.categoria}
                tipoMidia={noticia.tipoMidia}
              />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#A1A1AA] mb-2 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
              <span>Publicado em {dataHora} ({noticia.tempoRelativo})</span>
            </div>

            <h2
              id="leitura-rapida-titulo"
              className="font-display text-2xl sm:text-3xl font-bold text-[#FAFAFA] leading-tight"
            >
              {noticia.titulo}
            </h2>
          </div>

          <div className="space-y-3 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
            {noticia.conteudoCompleto.map((paragrafo, idx) => (
              <p key={idx}>{paragrafo}</p>
            ))}
          </div>

          {/* Ações */}
          <div className="pt-4 border-t border-[#27272A] flex flex-wrap items-center gap-2.5">
            <a
              href={noticia.urlFonte}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Ler matéria completa na fonte</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onToggleGuardar(noticia)}
              aria-pressed={guardada}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                guardada
                  ? 'bg-[#DC2626]/15 border-[#DC2626]/50 text-[#FAFAFA]'
                  : 'bg-[#18181B] border-[#27272A] text-[#D4D4D8] hover:text-white'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${guardada ? 'fill-[#DC2626] text-[#DC2626]' : ''}`}
                aria-hidden="true"
              />
              <span>{guardada ? 'Guardado' : 'Ler depois'}</span>
            </button>

            <a
              href={urlWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[#18181B] border border-[#27272A] text-[#D4D4D8] hover:border-emerald-500/50 hover:text-emerald-300 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <a
              href={urlTwitterX}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[#18181B] border border-[#27272A] text-[#D4D4D8] hover:border-[#FAFAFA]/40 hover:text-white transition-colors"
            >
              <span>Postar no X</span>
            </a>

            <button
              type="button"
              onClick={handleCopiarLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[#18181B] border border-[#27272A] text-[#D4D4D8] hover:text-white transition-colors cursor-pointer"
            >
              {copiado ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Link copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar link</span>
                </>
              )}
            </button>
          </div>

          {/* Comentários da Torcida */}
          <section className="pt-5 border-t border-[#27272A] space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#FAFAFA]">
                Voz da Arquibancada
              </h3>
              <span className="font-mono text-xs text-[#71717A] tabular-nums">
                ({comentarios.length})
              </span>
            </div>

            {erroComentarios ? (
              <p className="text-xs text-[#A1A1AA] bg-[#09090B] border border-[#27272A] rounded-lg p-3">
                {erroComentarios}
              </p>
            ) : (
              <>
                <form onSubmit={handleEnviarComentario} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={autorNome}
                      onChange={(e) => setAutorNome(e.target.value)}
                      placeholder="Seu nome ou apelido"
                      maxLength={48}
                      required
                      className="sm:col-span-1 h-9 px-3 rounded-md bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#DC2626]"
                    />
                    <div className="sm:col-span-2 flex gap-2">
                      <input
                        type="text"
                        value={conteudoComentario}
                        onChange={(e) => setConteudoComentario(e.target.value)}
                        placeholder="Deixe sua opinião sobre a notícia..."
                        maxLength={600}
                        required
                        className="flex-1 h-9 px-3 rounded-md bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#DC2626]"
                      />
                      <button
                        type="submit"
                        disabled={enviandoComentario}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{enviandoComentario ? '...' : 'Enviar'}</span>
                      </button>
                    </div>
                  </div>
                  {feedbackEnvio && (
                    <p className="text-xs text-[#D4D4D8]">{feedbackEnvio}</p>
                  )}
                </form>

                {carregandoComentarios ? (
                  <p className="text-xs text-[#71717A]">Carregando comentários...</p>
                ) : comentarios.length === 0 ? (
                  <p className="text-xs text-[#A1A1AA]">
                    Nenhum comentário ainda. Seja o primeiro cruzmaltino a opinar!
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {comentarios.map((c) => (
                      <li
                        key={c.id}
                        className="p-3 rounded-lg bg-[#09090B] border border-[#27272A]"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs mb-1">
                          <span className="font-semibold text-[#FAFAFA]">
                            {c.autorNome}
                          </span>
                          <span className="font-mono text-[11px] text-[#71717A]">
                            {c.tempoRelativo}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                          {c.conteudo}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
