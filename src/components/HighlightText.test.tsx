import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { describe, expect, it } from 'vitest';
import { HighlightText } from './HighlightText';
import { buildNewsArticleJsonLd } from './NewsJsonLd';
import type { Noticia } from '../types/vasco';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('HighlightText e NewsJsonLd', () => {
  it('destaca o termo buscado com <mark> ignorando maiúsculas/minúsculas e caracteres especiais', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(HighlightText, {
          texto: 'Nota oficial da (SAF) do Vasco sobre São Januário',
          termo: '(saf)',
        })
      );
    });

    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(1);
    expect(marks[0]?.textContent).toBe('(SAF)');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('não renderiza <mark> quando o termo está vazio', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(HighlightText, {
          texto: 'Treino no CT Moacyr Barbosa',
          termo: '   ',
        })
      );
    });

    expect(container.querySelectorAll('mark')).toHaveLength(0);
    expect(container.textContent).toBe('Treino no CT Moacyr Barbosa');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('gera estrutura JSON-LD ItemList com itens do tipo NewsArticle', () => {
    const noticias: Noticia[] = [
      {
        id: '10',
        titulo: 'Vasco vence clássico em São Januário',
        resumo: 'Equipe marca dois gols no segundo tempo e soma três pontos.',
        conteudoCompleto: ['Equipe marca dois gols no segundo tempo.'],
        categoria: 'Futebol Profissional',
        status: 'Oficial',
        tipoMidia: 'Artigo',
        fonte: 'ge',
        urlFonte: 'https://ge.globo.com/vasco-vence',
        publicadoEm: '2026-12-17T15:00:00.000Z',
        tempoRelativo: 'há 1 h',
        tags: ['Futebol Profissional', 'ge'],
      },
    ];

    const jsonLd = buildNewsArticleJsonLd(noticias);
    expect(jsonLd['@type']).toBe('ItemList');
    expect(jsonLd.numberOfItems).toBe(1);
    expect(jsonLd.itemListElement[0]?.item['@type']).toBe('NewsArticle');
    expect(jsonLd.itemListElement[0]?.item.headline).toBe(
      'Vasco vence clássico em São Januário'
    );
  });
});
