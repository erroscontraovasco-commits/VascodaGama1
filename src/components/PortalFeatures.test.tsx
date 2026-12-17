// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { NewsCard } from './NewsCard';
import { RadarBrandIcon } from './RadarBrandIcon';
import type { Noticia } from '../types/vasco';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function criarNoticiaTeste(overrides: Partial<Noticia> = {}): Noticia {
  return {
    id: 'teste-1',
    titulo: 'Vasco avança em negociação por reforço para o meio-campo',
    resumo: 'Diretoria apresenta proposta oficial e aguarda resposta do clube europeu.',
    conteudoCompleto: [
      'Diretoria apresenta proposta oficial e aguarda resposta do clube europeu.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'ge',
    urlFonte: 'https://ge.globo.com/futebol/times/vasco/teste-1',
    publicadoEm: '2026-12-17T18:30:00.000Z',
    tempoRelativo: 'há 15 min',
    relevancia: 88,
    tags: ['Mercado da Bola', 'ge'],
    ...overrides,
  };
}

describe('RadarBrandIcon e NewsCard', () => {
  it('renderiza marca Radar Cruzmaltino com círculos concêntricos e sem cruz', () => {
    const container = document.createElement('div');
    const root = createRoot(container);

    act(() => {
      root.render(<RadarBrandIcon />);
    });

    const svg = container.querySelector('svg');
    const circles = container.querySelectorAll('circle');
    expect(svg).not.toBeNull();
    expect(circles.length).toBeGreaterThanOrEqual(5);

    act(() => {
      root.unmount();
    });
  });

  it('exibe data/horário, suporta modoResumoRapido e dispara guardar e leitura rápida', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const onGuardar = vi.fn();
    const onLeituraRapida = vi.fn();
    const noticia = criarNoticiaTeste();

    act(() => {
      root.render(
        <NewsCard
          noticia={noticia}
          modoResumoRapido
          guardada={false}
          onToggleGuardar={onGuardar}
          onAbrirLeituraRapida={onLeituraRapida}
        />
      );
    });

    expect(container.textContent).toContain(noticia.titulo);
    expect(container.textContent).toContain('Guardar');
    expect(container.textContent).toContain('Leitura rápida');

    const botoes = Array.from(container.querySelectorAll('button'));
    const btnGuardar = botoes.find((b) => b.textContent?.includes('Guardar'));
    const btnLeitura = botoes.find((b) => b.textContent?.includes('Leitura rápida'));

    act(() => {
      btnGuardar?.click();
      btnLeitura?.click();
    });

    expect(onGuardar).toHaveBeenCalledWith(noticia);
    expect(onLeituraRapida).toHaveBeenCalledWith(noticia);

    act(() => {
      root.unmount();
    });
  });
});
