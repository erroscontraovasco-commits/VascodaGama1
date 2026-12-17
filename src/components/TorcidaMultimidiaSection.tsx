import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Film,
  Flame,
  History,
  Image as ImageIcon,
  Play,
  Vote,
} from 'lucide-react';
import { fetchEnquetes, registrarVotoEnquete } from '../services/noticiasService';
import { Enquete, Noticia } from '../types/vasco';

interface TorcidaMultimidiaSectionProps {
  noticias: Noticia[];
  onAbrirLeituraRapida: (noticia: Noticia) => void;
}

type FiltroVideo = 'todos' | 'coletivas' | 'bastidores' | 'setoristas';

const MARCOS_HISTORICOS_VASCO = [
  {
    ano: '1898',
    titulo: 'Fundação no Remo',
    resumo:
      'Fundado em 21 de agosto de 1898 por jovens remadores no Rio de Janeiro em homenagem ao navegador português Vasco da Gama.',
  },
  {
    ano: '1923',
    titulo: 'Os Camisas Negras',
    resumo:
      'Primeiro campeonato carioca conquistado no futebol com uma equipe multirracial e operária que desafiou a elite do esporte.',
  },
  {
    ano: '1924',
    titulo: 'A Resposta Histórica',
    resumo:
      'O presidente José Augusto Prestes recusou excluir 12 atletas negros e operários, consolidando o Vasco como símbolo de inclusão no futebol brasileiro.',
  },
  {
    ano: '1927',
    titulo: 'Inauguração de São Januário',
    resumo:
      'Construído em 10 meses com mobilização e recursos da torcida e sócios, tornando-se a casa histórica do clube.',
  },
  {
    ano: '1945–1952',
    titulo: 'Expresso da Vitória',
    resumo:
      'Esquadrão histórico campeão do Sul-Americano de Campeões de 1948 no Chile, precursor da Copa Libertadores.',
  },
  {
    ano: '1974 / 1989 / 1997 / 2000',
    titulo: 'Tetracampeão Brasileiro',
    resumo:
      'Conquistas nacionais lideradas por ídolos como Roberto Dinamite, Bebeto, Edmundo, Juninho Pernambucano e Romário.',
  },
  {
    ano: '1998',
    titulo: 'Campeão da América',
    resumo:
      'No ano do centenário, o Vasco venceu o Barcelona de Guayaquil na final e conquistou a Copa Libertadores da América.',
  },
  {
    ano: '2011',
    titulo: 'Copa do Brasil',
    resumo:
      'Conquista inédita da Copa do Brasil diante do Coritiba com o chamado "Trem Bala da Colina".',
  },
];

export function TorcidaMultimidiaSection({
  noticias,
  onAbrirLeituraRapida,
}: TorcidaMultimidiaSectionProps) {
  const [enquetes, setEnquetes] = useState<Enquete[]>([]);
  const [carregandoEnquetes, setCarregandoEnquetes] = useState(true);
  const [erroEnquetes, setErroEnquetes] = useState<string | null>(null);
  const [votosFeedback, setVotosFeedback] = useState<Record<string, string>>({});
  const [votandoId, setVotandoId] = useState<string | null>(null);
  const [filtroVideo, setFiltroVideo] = useState<FiltroVideo>('todos');

  const carregarEnquetes = useCallback(async () => {
    setCarregandoEnquetes(true);
    const res = await fetchEnquetes();
    setEnquetes(res.itens);
    setErroEnquetes(res.erro ?? null);
    setCarregandoEnquetes(false);
  }, []);

  useEffect(() => {
    void carregarEnquetes();
  }, [carregarEnquetes]);

  const handleVotar = async (enqueteId: string, opcaoId: string) => {
    if (votandoId) return;
    setVotandoId(enqueteId);
    const res = await registrarVotoEnquete(enqueteId, opcaoId);
    if (res.ok) {
      setVotosFeedback((prev) => ({
        ...prev,
        [enqueteId]: 'Voto computado com sucesso!',
      }));
      await carregarEnquetes();
    } else {
      setVotosFeedback((prev) => ({
        ...prev,
        [enqueteId]: res.erro ?? 'Não foi possível registrar o voto.',
      }));
    }
    setVotandoId(null);
  };

  const videos = useMemo(() => {
    const lista = noticias.filter(
      (n) => n.tipoMidia === 'Vídeo' || n.categoria === 'Vídeos'
    );
    if (filtroVideo === 'coletivas') {
      return lista.filter((v) =>
        /coletiva|entrevista|fala|declara/i.test(`${v.titulo} ${v.resumo}`)
      );
    }
    if (filtroVideo === 'bastidores') {
      return lista.filter((v) =>
        /bastidor|treino|melhores momentos|gol|vestiário/i.test(
          `${v.titulo} ${v.resumo}`
        )
      );
    }
    if (filtroVideo === 'setoristas') {
      return lista.filter((v) => !v.fonte.toLowerCase().includes('vascotv'));
    }
    return lista;
  }, [noticias, filtroVideo]);

  const imagensReais = useMemo(
    () =>
      noticias
        .filter((n) => Boolean(n.imagemUrl) && !n.imagemMedia)
        .slice(0, 8),
    [noticias]
  );

  return (
    <section aria-label="Torcida, Multimídia e História do Vasco" className="space-y-8">
      {/* Cabeçalho */}
      <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs uppercase tracking-wider mb-1">
          <Flame className="w-4 h-4" aria-hidden="true" />
          <span>Arquibancada & Memória</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA]">
          Torcida, Multimídia & História Cruzmaltina
        </h1>
        <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
          Enquetes, votação de Craque do Jogo, vídeos de coletivas e setoristas, galeria de fotos reais das matérias e linha do tempo histórica do Vasco.
        </p>
      </div>

      {/* Enquetes & Craque do Jogo */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Vote className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
            Enquetes & Craque do Jogo
          </h2>
        </div>

        {carregandoEnquetes ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
            <div className="h-44 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse" />
            <div className="h-44 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse" />
          </div>
        ) : erroEnquetes ? (
          <div className="p-4 rounded-xl bg-[#121215] border border-[#27272A] flex items-start gap-3 text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[#A1A1AA]">{erroEnquetes}</p>
          </div>
        ) : enquetes.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#121215] border border-[#27272A] text-center">
            <p className="text-sm font-semibold text-[#FAFAFA]">
              Nenhuma enquete ativa no momento
            </p>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Crie novas enquetes ou votações de Craque do Jogo no Painel Administrativo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {enquetes.map((enquete) => (
              <article
                key={enquete.id}
                className="bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#DC2626]/15 text-[#DC2626] border border-[#DC2626]/30">
                      {enquete.tipo === 'craque_jogo' ? 'Craque do Jogo' : 'Enquete'}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#FAFAFA] mt-2">
                      {enquete.titulo}
                    </h3>
                    {enquete.descricao && (
                      <p className="text-xs text-[#A1A1AA] mt-0.5">{enquete.descricao}</p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[#71717A] tabular-nums shrink-0">
                    {enquete.totalVotos} votos
                  </span>
                </div>

                <div className="space-y-2">
                  {enquete.opcoes.map((opc) => {
                    const pct =
                      enquete.totalVotos > 0
                        ? Math.round((opc.votos / enquete.totalVotos) * 100)
                        : 0;
                    return (
                      <button
                        key={opc.id}
                        type="button"
                        disabled={enquete.encerrada || votandoId === enquete.id}
                        onClick={() => void handleVotar(enquete.id, opc.id)}
                        className="w-full relative overflow-hidden rounded-lg bg-[#09090B] border border-[#27272A] hover:border-[#DC2626] p-3 text-left transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-[#DC2626]/20 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                        <div className="relative z-10 flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-medium text-[#FAFAFA]">{opc.label}</span>
                          <span className="font-mono text-xs text-[#D4D4D8] tabular-nums">
                            {pct}% ({opc.votos})
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {votosFeedback[enquete.id] && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{votosFeedback[enquete.id]}</span>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Central de Vídeos */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Entrevistas, Bastidores & Vídeos
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'todos', label: 'Todos' },
                { id: 'coletivas', label: 'Entrevistas & Coletivas' },
                { id: 'bastidores', label: 'Melhores Momentos & Bastidores' },
                { id: 'setoristas', label: 'Setoristas' },
              ] as { id: FiltroVideo; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltroVideo(f.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  filtroVideo === f.id
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {videos.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#A1A1AA] bg-[#121215] border border-[#27272A] rounded-xl p-6 text-center">
            Nenhum vídeo disponível neste filtro no momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.slice(0, 6).map((video) => (
              <article
                key={video.id}
                className="bg-[#121215] border border-[#27272A] hover:border-[#DC2626]/50 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#A1A1AA] mb-2">
                    <span className="inline-flex items-center gap-1 text-[#DC2626] font-semibold">
                      <Play className="w-3 h-3 fill-[#DC2626]" aria-hidden="true" />
                      {video.fonte}
                    </span>
                    <span>{video.tempoRelativo}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#FAFAFA] leading-snug mb-1.5">
                    {video.titulo}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2">{video.resumo}</p>
                </div>

                <div className="pt-2 border-t border-[#27272A]/80 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => onAbrirLeituraRapida(video)}
                    className="text-[#D4D4D8] hover:text-white cursor-pointer"
                  >
                    Ver resumo
                  </button>
                  <a
                    href={video.urlFonte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#DC2626] hover:underline"
                  >
                    <span>Assistir</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Galeria de Imagens */}
      {imagensReais.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Galeria das Matérias
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {imagensReais.map((item) => (
              <a
                key={item.id}
                href={item.urlFonte}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-video rounded-xl overflow-hidden bg-[#121215] border border-[#27272A] hover:border-[#DC2626]"
              >
                <img
                  src={item.imagemUrl}
                  alt={item.titulo}
                  width={480}
                  height={270}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-3 flex flex-col justify-end">
                  <span className="font-mono text-[10px] text-[#D4D4D8]">
                    Foto: {item.creditoImagem || item.fonte}
                  </span>
                  <p className="text-xs font-semibold text-white line-clamp-2">
                    {item.titulo}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* História do Vasco */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
            Linha do Tempo Histórica — CR Vasco da Gama
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {MARCOS_HISTORICOS_VASCO.map((marco) => (
            <article
              key={marco.ano}
              className="bg-[#121215] border border-[#27272A] rounded-xl p-4 space-y-2"
            >
              <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#DC2626] text-white">
                {marco.ano}
              </span>
              <h3 className="font-display text-lg font-bold text-[#FAFAFA]">
                {marco.titulo}
              </h3>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">{marco.resumo}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
