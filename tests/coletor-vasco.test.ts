import { describe, expect, it } from 'vitest';
import {
  dividirEmLotes,
  extrairOgImageDoHtml,
  isIpInternoOuPrivado,
  montarRegistroNoticia,
  normalizarUrl,
  validarUrlExternaSegura,
} from '../coletor-vasco.js';

describe('coletor-vasco helpers', () => {
  it('normaliza URLs removendo parâmetros de tracking, hash e barra final', () => {
    const limpa = normalizarUrl(
      'https://ge.globo.com/futebol/times/vasco/noticia/?utm_source=rss&fbclid=123#topo'
    );
    expect(limpa).toBe('https://ge.globo.com/futebol/times/vasco/noticia');

    const yt = normalizarUrl(
      'https://www.youtube.com/watch?v=abc123XYZ&feature=share&pp=ygU'
    );
    expect(yt).toBe('https://www.youtube.com/watch?v=abc123XYZ');
  });

  it('divide listas de notícias em lotes de tamanho fixo para o Gemini', () => {
    const itens = Array.from({ length: 14 }, (_, idx) => ({ id: idx + 1 }));
    const lotes = dividirEmLotes(itens, 6);

    expect(lotes).toHaveLength(3);
    expect(lotes[0]).toHaveLength(6);
    expect(lotes[1]).toHaveLength(6);
    expect(lotes[2]).toHaveLength(2);
  });

  it('bloqueia protocolos inseguros e IPs internos contra SSRF', async () => {
    expect(isIpInternoOuPrivado('127.0.0.1')).toBe(true);
    expect(isIpInternoOuPrivado('10.0.0.8')).toBe(true);
    expect(isIpInternoOuPrivado('172.16.5.1')).toBe(true);
    expect(isIpInternoOuPrivado('192.168.1.10')).toBe(true);
    expect(isIpInternoOuPrivado('169.254.169.254')).toBe(true);
    expect(isIpInternoOuPrivado('::1')).toBe(true);
    expect(isIpInternoOuPrivado('fd12:3456::1')).toBe(true);
    expect(isIpInternoOuPrivado('::ffff:127.0.0.1')).toBe(true);
    expect(isIpInternoOuPrivado('8.8.8.8')).toBe(false);

    expect(
      await validarUrlExternaSegura('http://ge.globo.com/vasco', { resolverDns: false })
    ).toBeNull();
    expect(
      await validarUrlExternaSegura('https://localhost/teste', { resolverDns: false })
    ).toBeNull();
    expect(
      await validarUrlExternaSegura('https://169.254.169.254/latest/meta-data', {
        resolverDns: false,
      })
    ).toBeNull();
    expect(
      await validarUrlExternaSegura('https://ge.globo.com/vasco', { resolverDns: false })
    ).toBe('https://ge.globo.com/vasco');
  });

  it('extrai og:image HTTPS do HTML e rejeita HTTP inseguro', () => {
    const htmlSeguro = `
      <html><head>
        <meta property="og:image" content="https://cdn.exemplo.com/vasco/foto.jpg?w=1200&amp;q=80" />
      </head></html>
    `;
    expect(extrairOgImageDoHtml(htmlSeguro, 'https://exemplo.com/materia')).toBe(
      'https://cdn.exemplo.com/vasco/foto.jpg?w=1200&q=80'
    );

    const htmlHttp = `
      <html><head>
        <meta property="og:image" content="http://cdn.exemplo.com/vasco/foto.jpg" />
      </head></html>
    `;
    expect(extrairOgImageDoHtml(htmlHttp, 'https://exemplo.com/materia')).toBeNull();
  });

  it('rejeita notícias irrelevantes e monta registro válido com imagem_url e credito_imagem', () => {
    const itemBase = {
      titulo_original: 'Vasco fecha contratação de atacante - ge',
      descricao_bruta: 'Jogador assina contrato até 2028 com o Cruzmaltino.',
      url_fonte: 'https://ge.globo.com/vasco/atacante',
      nome_fonte: 'ge',
      tipo_midia: 'artigo',
      publicado_em: '2026-12-17T12:00:00.000Z',
    };

    const descartada = montarRegistroNoticia(
      {
        relevante: false,
        relevancia: 35,
        motivo: 'clickbait',
        titulo_limpo: 'Bomba!',
        resumo: 'Clique aqui.',
        categoria: 'Mercado da Bola',
        status: 'Especulação',
      },
      itemBase
    );
    expect(descartada.aceita).toBe(false);

    const aceita = montarRegistroNoticia(
      {
        relevante: true,
        relevancia: 92,
        titulo_limpo: 'Vasco acerta contratação de atacante até 2028 - ge',
        resumo: 'Diretoria concluiu os exames médicos hoje. Apresentação ocorre nesta semana.',
        categoria: 'Mercado da Bola',
        status: 'Oficial',
      },
      itemBase,
      {
        imagem_url: 'https://s2-ge.glbimg.com/atacante.jpg',
        credito_imagem: 'ge',
      }
    );

    expect(aceita.aceita).toBe(true);
    if (aceita.aceita && aceita.registro) {
      expect(aceita.registro.titulo_limpo).toBe(
        'Vasco acerta contratação de atacante até 2028'
      );
      expect(aceita.registro.tipo_midia).toBe('artigo');
      expect(aceita.registro.status).toBe('Oficial');
      expect(aceita.registro.relevancia).toBe(92);
      expect(aceita.registro.imagem_url).toBe(
        'https://s2-ge.glbimg.com/atacante.jpg'
      );
      expect(aceita.registro.credito_imagem).toBe('ge');
    }
  });
});
