import { useMemo, useState } from 'react';
import { ArrowRightLeft, ExternalLink, Eye, Layers } from 'lucide-react';
import {
  agruparNoticiasMercadoPorTema,
  formatarDataHoraCurta,
} from '../services/noticiasService';
import { FiltroStatus, ItemMercado, Noticia } from '../types/vasco';
import { MercadoWidget } from './MercadoWidget';
import { NewsCard } from './NewsCard';
import { VeracidadeStamp } from './RadarBrandIcon';

interface MercadoCentralSectionProps {
  noticias: Noticia[];
  itensMercado: ItemMercado[];
  carregandoMercado: boolean;
  erroMercado: string | null;
  onRetryMercado: () => void;
  termoBusca?: string;
  modoResumoRapido: boolean;
  guardadosIds: Set<string>;
  onToggleGuardar: (noticia: Noticia) => void;
  onAbrirLeituraRapida: (noticia: Noticia) => void;
  onFiltrarJogador: (nome: string) => void;
}

const OPCOES_STATUS: FiltroStatus[] = ['Todos', 'Oficial', 'Apuração', 'Especulação'];

export function MercadoCentralSection({
  noticias,
  itensMercado,
  carregandoMercado,
  erroMercado,
  onRetryMercado,
  termoBusca,
  modoResumoRapido,
  guardadosIds,
  onToggleGuardar,
  onAbrirLeituraRapida,
  onFiltrarJogador,
}: MercadoCentralSectionProps) {
  const [statusFiltro, setStatusFiltro] = useState<FiltroStatus>('Todos');
  const [modoAgrupado, setModoAgrupado] = useState(true);

  const noticiasMercado = useMemo(() => {
    return noticias.filter((n) => {
      const ehMercado =
        n.categoria === 'Mercado da Bola' ||
        /reforç|contrata|negocia|empréstim|renova|sondagem|interesse|venda|saída/i.test(
          `${n.titulo} ${n.resumo}`
        );
      if (!ehMercado) return false;
      if (statusFiltro !== 'Todos' && n.status !== statusFiltro) return false;
      if (termoBusca && termoBusca.trim().length > 0) {
        const t = termoBusca.trim().toLowerCase();
        return (
          n.titulo.toLowerCase().includes(t) ||
          n.resumo.toLowerCase().includes(t) ||
          n.fonte.toLowerCase().includes(t)
        );
      }
      return true;
    });
  }, [noticias, statusFiltro, termoBusca]);

  const grupos = useMemo(
    () => agruparNoticiasMercadoPorTema(noticiasMercado, itensMercado),
    [noticiasMercado, itensMercado]
  );

  return (
    <section aria-label="Central do Mercado da Bola" className="space-y-6">
      <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs uppercase tracking-wider mb-1">
            <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
            <span>Central de Transferências</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA]">
            Mercado da Bola Cruzmaltino
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Contratações, renovações, saídas e rumores agrupados por assunto/jogador e classificados por nível de confirmação.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {OPCOES_STATUS.map((st) => {
            const ativo = statusFiltro === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFiltro(st)}
                aria-pressed={ativo}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  ativo
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {st}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setModoAgrupado((v) => !v)}
            aria-pressed={modoAgrupado}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
              modoAgrupado
                ? 'bg-[#FAFAFA] text-[#09090B] border-[#FAFAFA]'
                : 'bg-[#18181B] text-[#D4D4D8] border-[#27272A]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{modoAgrupado ? 'Agrupado por jogador' : 'Lista cronológica'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-4">
          {noticiasMercado.length === 0 ? (
            <div className="rounded-xl bg-[#121215] border border-[#27272A] p-8 text-center">
              <p className="font-display text-xl font-bold text-[#FAFAFA] mb-1">
                Nenhuma notícia do Mercado da Bola neste filtro
              </p>
              <p className="text-sm text-[#A1A1AA]">
                Altere o filtro de status ou aguarde a próxima atualização automática do coletor.
              </p>
            </div>
          ) : modoAgrupado ? (
            <div className="space-y-4">
              {grupos.map((grupo) => (
                <div
                  key={grupo.tema}
                  className="rounded-xl bg-[#121215] border border-[#27272A] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
                        {grupo.tema}
                      </h2>
                      <VeracidadeStamp status={grupo.statusDominante} />
                    </div>
                    <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                      {grupo.noticias.length}{' '}
                      {grupo.noticias.length === 1 ? 'notícia' : 'notícias agrupadas'}
                    </span>
                  </div>

                  <ul className="divide-y divide-[#27272A]/70">
                    {grupo.noticias.map((noticia) => (
                      <li key={noticia.id} className="py-3 first:pt-1 last:pb-0 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2">
                            <VeracidadeStamp status={noticia.status} />
                            <span className="font-semibold text-[#D4D4D8]">
                              {noticia.fonte}
                            </span>
                          </div>
                          <span className="font-mono text-[#71717A] tabular-nums">
                            {noticia.dataHoraFormatada || formatarDataHoraCurta(noticia.publicadoEm)} ({noticia.tempoRelativo})
                          </span>
                        </div>

                        <a
                          href={noticia.urlFonte}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group"
                        >
                          <h3 className="font-display text-lg font-bold text-[#FAFAFA] group-hover:text-[#DC2626] transition-colors">
                            {noticia.titulo}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5 leading-relaxed">
                            {noticia.resumo}
                          </p>
                        </a>

                        <div className="flex items-center justify-end gap-3 pt-1 text-xs">
                          <button
                            type="button"
                            onClick={() => onAbrirLeituraRapida(noticia)}
                            className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-white cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Leitura rápida</span>
                          </button>
                          <a
                            href={noticia.urlFonte}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#FAFAFA] hover:text-[#DC2626]"
                          >
                            <span>Ler na fonte</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {noticiasMercado.map((noticia) => (
                <NewsCard
                  key={noticia.id}
                  noticia={noticia}
                  termoBusca={termoBusca}
                  modoResumoRapido={modoResumoRapido}
                  guardada={guardadosIds.has(noticia.id)}
                  onToggleGuardar={onToggleGuardar}
                  onAbrirLeituraRapida={onAbrirLeituraRapida}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <MercadoWidget
            itens={itensMercado}
            carregando={carregandoMercado}
            erro={erroMercado}
            onRetry={onRetryMercado}
            onFiltrarJogador={onFiltrarJogador}
          />
        </aside>
      </div>
    </section>
  );
}
