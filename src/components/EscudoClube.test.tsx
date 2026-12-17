import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { EscudoClube, obterSiglaClube, slugificarNomeClube } from './EscudoClube';
import { NewsCard } from './NewsCard';
import type { Noticia } from '../types/vasco';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('EscudoClube e imagens no NewsCard', () => {
  it('slugifica nomes de clubes e gera siglas corretamente', () => {
    expect(slugificarNomeClube('Vasco da Gama')).toBe('vasco-da-gama');
    expect(slugificarNomeClube('São Paulo FC')).toBe('sao-paulo-fc');
    expect(obterSiglaClube('Nova Iguaçu')).toBe('NI');
    expect(obterSiglaClube('Flamengo')).toBe('FLA');
  });

  it('tenta carregar escudo local e cai para iniciais após falha das extensões', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(React.createElement(EscudoClube, { nome: 'Nova Iguaçu' }));
    });

    const img1 = container.querySelector('img');
    expect(img1?.getAttribute('src')).toBe('/escudos/nova-iguacu.svg');

    // Simula falhas .svg -> .png -> .webp até exibir fallback de iniciais
    act(() => {
      container.querySelector('img')?.dispatchEvent(new Event('error'));
    });
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/escudos/nova-iguacu.png');

    act(() => {
      container.querySelector('img')?.dispatchEvent(new Event('error'));
    });
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/escudos/nova-iguacu.webp');

    act(() => {
      container.querySelector('img')?.dispatchEvent(new Event('error'));
    });
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe('NI');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('exibe imagem real no NewsCard com crédito discreto e fallback temático em onError', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const noticia: Noticia = {
      id: '100',
      titulo: 'Vasco treina em São Januário antes do clássico',
      resumo: 'Elenco realiza atividade tática visando o próximo compromisso.',
      conteudoCompleto: ['Elenco realiza atividade tática.'],
      categoria: 'Futebol Profissional',
      status: 'Oficial',
      tipoMidia: 'Artigo',
      fonte: 'ge',
      urlFonte: 'https://ge.globo.com/vasco/treino',
      publicadoEm: '2026-12-17T12:00:00.000Z',
      tempoRelativo: 'há 15 min',
      imagemUrl: 'https://s2-ge.glbimg.com/exemplo/foto.jpg',
      creditoImagem: 'ge',
      tags: ['Futebol Profissional', 'ge'],
    };

    act(() => {
      root.render(React.createElement(NewsCard, { noticia }));
    });

    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://s2-ge.glbimg.com/exemplo/foto.jpg');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(img?.getAttribute('width')).toBe('640');
    expect(img?.getAttribute('height')).toBe('360');
    expect(container.textContent).toContain('Foto: ge');

    // Simula erro de carregamento e valida fallback temático
    act(() => {
      img?.dispatchEvent(new Event('error'));
    });

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('Futebol Profissional');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
