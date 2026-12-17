import { useEffect } from 'react';
import { Noticia } from '../types/vasco';

interface NewsJsonLdProps {
  noticias: Noticia[];
}

export function buildNewsArticleJsonLd(noticias: Noticia[]) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const defaultImage = `${origin}/og-image.png`;

  const articles = noticias.slice(0, 10).map((item) => ({
    '@type': 'NewsArticle',
    headline: item.titulo,
    description: item.resumo,
    datePublished: item.publicadoEm,
    articleSection: item.categoria,
    inLanguage: 'pt-BR',
    url: item.urlFonte,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': item.urlFonte,
    },
    image: item.imagemUrl ? [item.imagemUrl] : [defaultImage],
    author: {
      '@type': 'Organization',
      name: item.fonte,
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: 'RADAR CRUZMALTINO',
      logo: {
        '@type': 'ImageObject',
        url: `${origin}/favicon.svg`,
      },
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'RADAR CRUZMALTINO — Últimas notícias do Vasco da Gama',
    numberOfItems: articles.length,
    itemListElement: articles.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: article,
    })),
  };
}

export function NewsJsonLd({ noticias }: NewsJsonLdProps) {
  useEffect(() => {
    const scriptId = 'radar-news-article-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (noticias.length === 0) {
      if (scriptEl) {
        scriptEl.remove();
      }
      return;
    }

    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    scriptEl.textContent = JSON.stringify(buildNewsArticleJsonLd(noticias));

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.remove();
      }
    };
  }, [noticias]);

  return null;
}
