import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Users } from 'lucide-react';
import { fetchElenco } from '../services/noticiasService';
import { JogadorElenco } from '../types/vasco';

type FiltroPosicao = 'Todos' | 'Goleiros' | 'Defensores' | 'Meio-campistas' | 'Atacantes' | 'Comissão Técnica';

function classificarGrupo(j: JogadorElenco): Exclude<FiltroPosicao, 'Todos'> {
  if (j.ehComissao) return 'Comissão Técnica';
  const pos = j.posicao.toUpperCase();
  if (pos.includes('GOL')) return 'Goleiros';
  if (pos.includes('ZAG') || pos.includes('LAT') || pos === 'LD' || pos === 'LE') {
    return 'Defensores';
  }
  if (pos.includes('ATA') || pos.includes('PON') || pos.includes('CEN')) {
    return 'Atacantes';
  }
  return 'Meio-campistas';
}

function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? '')
    .join('')
    .toUpperCase();
}

export function ElencoSection() {
  const [jogadores, setJogadores] = useState<JogadorElenco[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroPosicao>('Todos');
  const [fotosComErro, setFotosComErro] = useState<Set<string>>(() => new Set());

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    const res = await fetchElenco();
    setJogadores(res.itens);
    setErro(res.erro ?? null);
    setCarregando(false);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const filtrados = useMemo(() => {
    if (filtro === 'Todos') return jogadores;
    return jogadores.filter((j) => classificarGrupo(j) === filtro);
  }, [jogadores, filtro]);

  return (
    <section aria-label="Elenco Profissional e Comissão Técnica" className="space-y-6">
      <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Plantel Cruzmaltino</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA]">
            Elenco & Comissão Técnica
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Jogadores cadastrados, posição, número da camisa, idade e estatísticas da temporada.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void carregar()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-xs font-semibold text-[#FAFAFA] transition-colors self-start md:self-center cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${carregando ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Atualizar elenco</span>
        </button>
      </div>

      {/* Filtros por posição */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            'Todos',
            'Goleiros',
            'Defensores',
            'Meio-campistas',
            'Atacantes',
            'Comissão Técnica',
          ] as FiltroPosicao[]
        ).map((op) => {
          const ativo = filtro === op;
          return (
            <button
              key={op}
              type="button"
              onClick={() => setFiltro(op)}
              aria-pressed={ativo}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                ativo
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {op}
            </button>
          );
        })}
      </div>

      {carregando ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse" />
          ))}
        </div>
      ) : erro ? (
        <div
          role="alert"
          className="p-5 rounded-xl bg-[#121215] border border-[#DC2626]/40 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm">
            <p className="font-semibold text-[#FAFAFA]">Configuração ou tabela pendente</p>
            <p className="text-[#A1A1AA] mt-0.5">{erro}</p>
          </div>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="rounded-xl bg-[#121215] border border-[#27272A] p-8 text-center">
          <p className="font-display text-xl font-bold text-[#FAFAFA] mb-1">
            Nenhum integrante encontrado na tabela &quot;elenco&quot;
          </p>
          <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-lg mx-auto">
            Cadastre os jogadores e a comissão técnica no Painel Administrativo ou diretamente na tabela <code className="text-[#FAFAFA]">elenco</code> do Supabase para listá-los aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtrados.map((jogador) => {
            const mostrarFoto = Boolean(jogador.fotoUrl) && !fotosComErro.has(jogador.id);
            return (
              <article
                key={jogador.id}
                className="bg-[#121215] border border-[#27272A] hover:border-[#DC2626]/50 rounded-xl p-4 flex flex-col gap-3 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 rounded-full bg-[#09090B] border border-[#27272A] overflow-hidden flex items-center justify-center shrink-0">
                    {mostrarFoto ? (
                      <img
                        src={jogador.fotoUrl}
                        alt={jogador.nome}
                        width={56}
                        height={56}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFotosComErro((prev) => new Set(prev).add(jogador.id))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-lg font-bold text-[#FAFAFA]">
                        {iniciais(jogador.nome)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {jogador.numeroCamisa !== null && (
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-[#DC2626] text-white tabular-nums">
                          #{jogador.numeroCamisa}
                        </span>
                      )}
                      <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                        {jogador.ehComissao ? jogador.cargo || 'Comissão' : jogador.posicao}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#FAFAFA] truncate mt-0.5">
                      {jogador.nome}
                    </h2>

                    {jogador.idade !== null && (
                      <p className="text-xs text-[#71717A]">{jogador.idade} anos</p>
                    )}
                  </div>
                </div>

                {!jogador.ehComissao && (
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#27272A]/80 text-center">
                    <div>
                      <p className="text-[10px] font-mono uppercase text-[#71717A]">Jogos</p>
                      <p className="font-mono text-sm font-bold text-[#FAFAFA] tabular-nums">
                        {jogador.jogos}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-[#71717A]">Gols</p>
                      <p className="font-mono text-sm font-bold text-[#FAFAFA] tabular-nums">
                        {jogador.gols}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-[#71717A]">Assist.</p>
                      <p className="font-mono text-sm font-bold text-[#FAFAFA] tabular-nums">
                        {jogador.assistencias}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
