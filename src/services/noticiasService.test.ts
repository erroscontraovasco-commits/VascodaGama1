import { describe, expect, it } from 'vitest';
import {
  agruparNoticiasMercadoPorTema,
  atribuirDestaquesHero,
  construirSrcSetSePossivel,
  extrairVideosDasNoticias,
  filtrarNoticiasLocalmente,
  formatarDataHoraCurta,
  formatarTempoRelativo,
  mapSupabaseRowToNoticia,
  subscribeNoticiasRealtime,
} from './noticiasService';
import type { Noticia, NoticiaSupabaseRow } from '../types/vasco';

function criarNoticiaMock(overrides: Partial<Noticia> = {}): Noticia {
  return {
    id: 'n-1',
    titulo: 'Vasco encaminha renovação de contrato em São Januário',
    resumo: 'Diretoria avança nas tratativas e prepara anúncio oficial.',
    conteudoCompleto: ['Diretoria avança nas tratativas e prepara anúncio oficial.'],
    categoria: 'Mercado da Bola',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'ge',
    urlFonte: 'https://ge.globo.com/futebol/times/vasco/noticia-1',
    publicadoEm: new Date().toISOString(),
    tempoRelativo: 'agora',
    relevancia: 80,
    tags: ['Mercado da Bola', 'ge'],
    ...overrides,
  };
}

describe('noticiasService', () => {
  it('mapeia corretamente uma linha do Supabase para Noticia', () => {
    const row: NoticiaSupabaseRow = {
      id: 42,
      titulo_limpo: 'Vasco oficializa novo reforço para o meio-campo',
      resumo: 'Contrato vai até o fim da temporada. Jogador já treina no CT.',
      url_fonte: 'https://vasco.com.br/nota-oficial',
      nome_fonte: 'VascoTV',
      tipo_midia: 'video',
      categoria: 'Mercado da Bola',
      status: 'Oficial',
      relevancia: 95,
      publicado_em: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      imagem_url: 'https://i.ytimg.com/vi/abc123XYZ/hqdefault.jpg',
      credito_imagem: 'VascoTV',
    };

    const noticia = mapSupabaseRowToNoticia(row);

    expect(noticia.id).toBe('42');
    expect(noticia.tipoMidia).toBe('Vídeo');
    expect(noticia.status).toBe('Oficial');
    expect(noticia.categoria).toBe('Mercado da Bola');
    expect(noticia.relevancia).toBe(95);
    expect(noticia.tempoRelativo).toBe('há 10 min');
    expect(noticia.imagemUrl).toBe('https://i.ytimg.com/vi/abc123XYZ/hqdefault.jpg');
    expect(noticia.creditoImagem).toBe('VascoTV');
    expect(construirSrcSetSePossivel(noticia.imagemUrl)).toContain('mqdefault.jpg 320w');
  });

  it('atribui destaques do Hero por maior relevância sem perder a ordem original', () => {
    const n1 = criarNoticiaMock({ id: '1', relevancia: 70 });
    const n2 = criarNoticiaMock({ id: '2', relevancia: 98 });
    const n3 = criarNoticiaMock({ id: '3', relevancia: 85 });
    const n4 = criarNoticiaMock({ id: '4', relevancia: 88 });

    const resultado = atribuirDestaquesHero([n1, n2, n3, n4]);

    expect(resultado.find((n) => n.id === '2')?.destaqueHero).toBe('principal');
    expect(resultado.find((n) => n.id === '4')?.destaqueHero).toBe('secundaria-1');
    expect(resultado.find((n) => n.id === '3')?.destaqueHero).toBe('secundaria-2');
    expect(resultado.find((n) => n.id === '1')?.destaqueHero).toBeUndefined();
    expect(resultado.find((n) => n.id === '2')?.imagemMedia).toBeDefined();
  });

  it('filtra notícias por Modo Só Oficial, categoria, tipo de mídia e busca', () => {
    const oficial = criarNoticiaMock({
      id: '1',
      titulo: 'Vasco anuncia contratação de Cuiabano',
      status: 'Oficial',
      categoria: 'Mercado da Bola',
      tipoMidia: 'Artigo',
    });
    const rumor = criarNoticiaMock({
      id: '2',
      titulo: 'Rumor envolvendo Cuiabano ganha força',
      status: 'Especulação',
      categoria: 'Mercado da Bola',
      tipoMidia: 'Artigo',
    });
    const videoBase = criarNoticiaMock({
      id: '3',
      titulo: 'Bastidores da vitória do Sub-20 na VascoTV',
      status: 'Oficial',
      categoria: 'Base',
      tipoMidia: 'Vídeo',
    });

    const lista = [oficial, rumor, videoBase];

    expect(
      filtrarNoticiasLocalmente(lista, { apenasOficial: true }).map((n) => n.id)
    ).toEqual(['1', '3']);

    expect(
      filtrarNoticiasLocalmente(lista, {
        apenasOficial: true,
        busca: 'cuiabano',
      }).map((n) => n.id)
    ).toEqual(['1']);

    expect(
      filtrarNoticiasLocalmente(lista, { categoria: 'Vídeos' }).map((n) => n.id)
    ).toEqual(['3']);
  });

  it('extrai até 5 vídeos e formata data/horário e tempo relativo', () => {
    const lista = Array.from({ length: 7 }, (_, i) =>
      criarNoticiaMock({
        id: `v-${i}`,
        tipoMidia: 'Vídeo',
        categoria: 'Futebol Profissional',
      })
    );

    const videos = extrairVideosDasNoticias(lista);
    expect(videos).toHaveLength(5);
    expect(formatarTempoRelativo(null)).toBe('agora');
    expect(
      formatarTempoRelativo(new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString())
    ).toBe('ontem');
    expect(formatarDataHoraCurta('2026-12-17T18:30:00.000Z')).toMatch(/\d{2}\/\d{2} · \d{2}:\d{2}/);
  });

  it('agrupa notícias semelhantes do Mercado da Bola por jogador/assunto', () => {
    const m1 = criarNoticiaMock({
      id: 'm1',
      titulo: 'Vasco avança por Cuiabano para a lateral esquerda',
      status: 'Apuração',
    });
    const m2 = criarNoticiaMock({
      id: 'm2',
      titulo: 'Cuiabano realiza exames médicos no Rio de Janeiro',
      status: 'Oficial',
    });
    const m3 = criarNoticiaMock({
      id: 'm3',
      titulo: 'Clube monitora situação de Payet',
      status: 'Especulação',
    });

    const grupos = agruparNoticiasMercadoPorTema([m1, m2, m3]);
    const grupoCuiabano = grupos.find((g) => g.tema === 'Cuiabano');
    expect(grupoCuiabano).toBeDefined();
    expect(grupoCuiabano?.noticias).toHaveLength(2);
    expect(grupoCuiabano?.statusDominante).toBe('Oficial');
  });

  it('notifica desconexão segura em subscribeNoticiasRealtime quando Supabase não está configurado', () => {
    let statusConectado: boolean | null = null;
    const unsubscribe = subscribeNoticiasRealtime({
      onInsert: () => {},
      onStatusChange: (conectado) => {
        statusConectado = conectado;
      },
    });

    expect(statusConectado).toBe(false);
    expect(typeof unsubscribe).toBe('function');
    expect(() => unsubscribe()).not.toThrow();
  });
});
