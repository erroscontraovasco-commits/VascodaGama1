import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Calendar,
  MapPin,
  Radio,
  RefreshCw,
  Trophy,
  Tv,
  Users,
} from 'lucide-react';
import {
  fetchClassificacao,
  fetchJogosPainel,
} from '../services/noticiasService';
import { ClassificacaoLinha, JogoDetalhado } from '../types/vasco';
import { EscudoClube } from './EscudoClube';

export function FutebolAoVivoSection() {
  const [jogos, setJogos] = useState<JogoDetalhado[]>([]);
  const [classificacao, setClassificacao] = useState<ClassificacaoLinha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroJogos, setErroJogos] = useState<string | null>(null);
  const [erroTabela, setErroTabela] = useState<string | null>(null);
  const [jogoSelecionadoId, setJogoSelecionadoId] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    const [resJogos, resClassificacao] = await Promise.all([
      fetchJogosPainel(),
      fetchClassificacao(),
    ]);
    setJogos(resJogos.itens);
    setErroJogos(resJogos.erro ?? null);
    setClassificacao(resClassificacao.itens);
    setErroTabela(resClassificacao.erro ?? null);

    if (resJogos.itens.length > 0) {
      const aoVivo = resJogos.itens.find((j) => j.status === 'ao_vivo');
      setJogoSelecionadoId((aoVivo ?? resJogos.itens[0]).id);
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const jogosAoVivo = jogos.filter((j) => j.status === 'ao_vivo');
  const proximosJogos = jogos
    .filter((j) => j.status === 'agendado')
    .sort((a, b) => new Date(a.dataHoraIso).getTime() - new Date(b.dataHoraIso).getTime());
  const jogosEncerrados = jogos.filter((j) => j.status === 'encerrado');

  const jogoDestaque =
    jogos.find((j) => j.id === jogoSelecionadoId) ??
    jogosAoVivo[0] ??
    proximosJogos[0] ??
    jogosEncerrados[0] ??
    null;

  return (
    <section aria-label="Futebol Ao Vivo, Jogos e Classificação" className="space-y-6">
      <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4" aria-hidden="true" />
            <span>Central de Jogos</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA]">
            Futebol Ao Vivo, Resultados & Tabela
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Placares em tempo real, próximos compromissos, escalações, estatísticas e classificação alimentados pelo banco Supabase.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void carregar()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-xs font-semibold text-[#FAFAFA] transition-colors self-start sm:self-center cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${carregando ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Atualizar painel</span>
        </button>
      </div>

      {carregando ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" aria-busy="true">
          <div className="lg:col-span-7 h-72 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-xl bg-[#121215] border border-[#27272A] animate-pulse" />
        </div>
      ) : (
        <>
          {erroJogos && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#121215] border border-[#DC2626]/40 flex items-start gap-3 text-xs sm:text-sm text-[#D4D4D8]"
            >
              <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#FAFAFA]">Aviso de integração (Jogos)</p>
                <p className="text-[#A1A1AA] mt-0.5">{erroJogos}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Coluna Esquerda: Placar / Escalação / Estatísticas + Lista */}
            <div className="lg:col-span-7 space-y-6">
              {jogoDestaque ? (
                <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
                    <span className="font-display text-sm font-bold uppercase tracking-wide text-[#FAFAFA]">
                      {jogoDestaque.competicao} · {jogoDestaque.rodada}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold uppercase ${
                        jogoDestaque.status === 'ao_vivo'
                          ? 'bg-[#DC2626] text-white animate-pulse'
                          : jogoDestaque.status === 'encerrado'
                          ? 'bg-[#27272A] text-[#D4D4D8]'
                          : 'bg-[#18181B] border border-[#27272A] text-[#FAFAFA]'
                      }`}
                    >
                      {jogoDestaque.status === 'ao_vivo'
                        ? 'AO VIVO'
                        : jogoDestaque.status === 'encerrado'
                        ? 'ENCERRADO'
                        : 'AGENDADO'}
                    </span>
                  </div>

                  {/* Placar com EscudoClube */}
                  <div className="grid grid-cols-3 items-center gap-3 py-4 px-4 rounded-xl bg-[#09090B] border border-[#27272A]">
                    <div className="flex flex-col items-center text-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center overflow-hidden">
                        <EscudoClube nome={jogoDestaque.mandante} tamanhoPx={36} />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#FAFAFA]">
                        {jogoDestaque.mandante}
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      {jogoDestaque.placarMandante !== null &&
                      jogoDestaque.placarVisitante !== null ? (
                        <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA] tabular-nums">
                          {jogoDestaque.placarMandante}{' '}
                          <span className="text-[#DC2626]">×</span>{' '}
                          {jogoDestaque.placarVisitante}
                        </div>
                      ) : (
                        <span className="font-display text-xl font-bold text-[#DC2626] tracking-widest">
                          VS
                        </span>
                      )}
                      <span className="font-mono text-xs text-[#A1A1AA] mt-1 tabular-nums">
                        {jogoDestaque.dataFormatada} · {jogoDestaque.horario}
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center overflow-hidden">
                        <EscudoClube nome={jogoDestaque.visitante} tamanhoPx={36} />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#FAFAFA]">
                        {jogoDestaque.visitante}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#D4D4D8]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                      {jogoDestaque.estadio}
                      {jogoDestaque.localCidade ? ` (${jogoDestaque.localCidade})` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Tv className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
                      {jogoDestaque.transmissao}
                    </span>
                  </div>

                  {/* Escalações */}
                  {(jogoDestaque.escalacaoMandante.length > 0 ||
                    jogoDestaque.escalacaoVisitante.length > 0) && (
                    <div className="pt-4 border-t border-[#27272A] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                        <Users className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Escalações</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3 rounded-lg bg-[#09090B] border border-[#27272A]">
                          <p className="font-bold text-[#FAFAFA] mb-2">
                            {jogoDestaque.mandante}
                          </p>
                          <ul className="space-y-1 text-[#D4D4D8]">
                            {jogoDestaque.escalacaoMandante.map((nome, idx) => (
                              <li key={idx}>{nome}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 rounded-lg bg-[#09090B] border border-[#27272A]">
                          <p className="font-bold text-[#FAFAFA] mb-2">
                            {jogoDestaque.visitante}
                          </p>
                          <ul className="space-y-1 text-[#D4D4D8]">
                            {jogoDestaque.escalacaoVisitante.map((nome, idx) => (
                              <li key={idx}>{nome}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Estatísticas */}
                  {Object.keys(jogoDestaque.estatisticas).length > 0 && (
                    <div className="pt-4 border-t border-[#27272A] space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                        <BarChart3 className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Estatísticas da Partida</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {jogoDestaque.estatisticas.posseMandante !== undefined && (
                          <div className="p-2.5 rounded bg-[#09090B] border border-[#27272A] text-center">
                            <p className="text-[#71717A] text-[10px] uppercase">Posse (%)</p>
                            <p className="font-mono font-bold text-[#FAFAFA] mt-0.5 tabular-nums">
                              {jogoDestaque.estatisticas.posseMandante}% ×{' '}
                              {jogoDestaque.estatisticas.posseVisitante ?? 0}%
                            </p>
                          </div>
                        )}
                        {jogoDestaque.estatisticas.finalizacoesMandante !== undefined && (
                          <div className="p-2.5 rounded bg-[#09090B] border border-[#27272A] text-center">
                            <p className="text-[#71717A] text-[10px] uppercase">Chutes</p>
                            <p className="font-mono font-bold text-[#FAFAFA] mt-0.5 tabular-nums">
                              {jogoDestaque.estatisticas.finalizacoesMandante} ×{' '}
                              {jogoDestaque.estatisticas.finalizacoesVisitante ?? 0}
                            </p>
                          </div>
                        )}
                        {jogoDestaque.estatisticas.noAlvoMandante !== undefined && (
                          <div className="p-2.5 rounded bg-[#09090B] border border-[#27272A] text-center">
                            <p className="text-[#71717A] text-[10px] uppercase">No alvo</p>
                            <p className="font-mono font-bold text-[#FAFAFA] mt-0.5 tabular-nums">
                              {jogoDestaque.estatisticas.noAlvoMandante} ×{' '}
                              {jogoDestaque.estatisticas.noAlvoVisitante ?? 0}
                            </p>
                          </div>
                        )}
                        {jogoDestaque.estatisticas.escanteiosMandante !== undefined && (
                          <div className="p-2.5 rounded bg-[#09090B] border border-[#27272A] text-center">
                            <p className="text-[#71717A] text-[10px] uppercase">Escanteios</p>
                            <p className="font-mono font-bold text-[#FAFAFA] mt-0.5 tabular-nums">
                              {jogoDestaque.estatisticas.escanteiosMandante} ×{' '}
                              {jogoDestaque.estatisticas.escanteiosVisitante ?? 0}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-[#121215] border border-[#27272A] rounded-xl p-8 text-center">
                  <Calendar className="w-8 h-8 text-[#52525B] mx-auto mb-2" aria-hidden="true" />
                  <p className="font-display text-xl font-bold text-[#FAFAFA]">
                    Nenhuma partida cadastrada na tabela &quot;jogos&quot;
                  </p>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1 max-w-md mx-auto">
                    Cadastre jogos ao vivo, próximos confrontos ou resultados anteriores no Supabase (tabela <code className="text-[#FAFAFA]">jogos</code>) para exibi-los aqui sem dados simulados.
                  </p>
                </div>
              )}

              {/* Lista de Próximos e Resultados */}
              {jogos.length > 0 && (
                <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold uppercase text-[#FAFAFA]">
                    Calendário & Resultados Recentes
                  </h2>
                  <ul className="divide-y divide-[#27272A]/80">
                    {jogos.map((j) => {
                      const selecionado = jogoDestaque?.id === j.id;
                      return (
                        <li key={j.id}>
                          <button
                            type="button"
                            onClick={() => setJogoSelecionadoId(j.id)}
                            className={`w-full py-3 px-2 rounded-lg flex flex-wrap items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              selecionado ? 'bg-[#18181B]' : 'hover:bg-[#18181B]/60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <EscudoClube nome={j.mandante} tamanhoPx={22} className="w-5 h-5 object-contain shrink-0" />
                              <span className="text-xs sm:text-sm font-semibold text-[#FAFAFA] truncate">
                                {j.mandante}
                              </span>
                              <span className="font-mono text-xs text-[#DC2626] font-bold tabular-nums shrink-0">
                                {j.placarMandante !== null && j.placarVisitante !== null
                                  ? `${j.placarMandante} × ${j.placarVisitante}`
                                  : '×'}
                              </span>
                              <EscudoClube nome={j.visitante} tamanhoPx={22} className="w-5 h-5 object-contain shrink-0" />
                              <span className="text-xs sm:text-sm font-semibold text-[#FAFAFA] truncate">
                                {j.visitante}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-[11px] font-mono text-[#A1A1AA] shrink-0">
                              <span>{j.dataFormatada}</span>
                              <span className="px-1.5 py-0.5 rounded bg-[#09090B] border border-[#27272A] uppercase">
                                {j.status === 'ao_vivo'
                                  ? 'Ao vivo'
                                  : j.status === 'encerrado'
                                  ? 'Fim'
                                  : j.horario}
                              </span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Coluna Direita: Tabela de Classificação */}
            <div className="lg:col-span-5 bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold uppercase text-[#FAFAFA]">
                    Tabela de Classificação
                  </h2>
                </div>
                {classificacao[0] && (
                  <span className="font-mono text-[11px] text-[#A1A1AA]">
                    {classificacao[0].competicao}
                  </span>
                )}
              </div>

              {erroTabela ? (
                <p className="text-xs text-[#A1A1AA] leading-relaxed">{erroTabela}</p>
              ) : classificacao.length === 0 ? (
                <p className="text-xs text-[#A1A1AA] leading-relaxed py-4 text-center">
                  Nenhuma classificação cadastrada na tabela &quot;campeonato_classificacao&quot; no momento.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#27272A] font-mono text-[10px] uppercase text-[#71717A]">
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Clube</th>
                        <th className="py-2 px-1.5 text-right">P</th>
                        <th className="py-2 px-1.5 text-right">J</th>
                        <th className="py-2 px-1.5 text-right">V</th>
                        <th className="py-2 pl-1.5 text-right">SG</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27272A]/60">
                      {classificacao.map((row) => {
                        const ehVasco = row.clube.toLowerCase().includes('vasco');
                        return (
                          <tr
                            key={row.id}
                            className={ehVasco ? 'bg-[#DC2626]/15 font-semibold' : ''}
                          >
                            <td className="py-2 pr-2 font-mono tabular-nums text-[#A1A1AA]">
                              {row.posicao}
                            </td>
                            <td className="py-2 pr-2">
                              <div className="flex items-center gap-2">
                                <EscudoClube
                                  nome={row.clube}
                                  tamanhoPx={18}
                                  className="w-4 h-4 object-contain shrink-0"
                                />
                                <span className="text-[#FAFAFA] truncate max-w-[140px]">
                                  {row.clube}
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-1.5 text-right font-mono font-bold text-[#FAFAFA] tabular-nums">
                              {row.pontos}
                            </td>
                            <td className="py-2 px-1.5 text-right font-mono text-[#A1A1AA] tabular-nums">
                              {row.jogos}
                            </td>
                            <td className="py-2 px-1.5 text-right font-mono text-[#A1A1AA] tabular-nums">
                              {row.vitorias}
                            </td>
                            <td className="py-2 pl-1.5 text-right font-mono text-[#A1A1AA] tabular-nums">
                              {row.saldoGols > 0 ? `+${row.saldoGols}` : row.saldoGols}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
