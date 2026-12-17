import { useEffect, useState } from 'react';

interface EscudoClubeProps {
  nome: string;
  tamanhoPx?: number;
  className?: string;
}

const EXTENSOES_ESCUDOS = ['svg', 'png', 'webp'] as const;

export function slugificarNomeClube(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function obterSiglaClube(nome: string): string {
  const palavras = nome
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^[A-Z0-9]+$/.test(p));
  if (palavras.length >= 2) {
    return palavras
      .slice(0, 3)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
  }
  return nome.trim().slice(0, 3).toUpperCase() || 'CLB';
}

export function EscudoClube({
  nome,
  tamanhoPx = 28,
  className = 'w-7 h-7 object-contain',
}: EscudoClubeProps) {
  const slug = slugificarNomeClube(nome);
  const [indiceExt, setIndiceExt] = useState(0);

  useEffect(() => {
    setIndiceExt(0);
  }, [slug]);

  const esgotado = !slug || indiceExt >= EXTENSOES_ESCUDOS.length;
  if (esgotado) {
    return (
      <span
        aria-label={`Iniciais de ${nome}`}
        className="font-display text-xs font-bold text-[#A1A1AA] select-none"
      >
        {obterSiglaClube(nome)}
      </span>
    );
  }

  const extensaoAtual = EXTENSOES_ESCUDOS[indiceExt];
  const src = `/escudos/${slug}.${extensaoAtual}`;

  return (
    <img
      src={src}
      alt={`Escudo ${nome}`}
      width={tamanhoPx}
      height={tamanhoPx}
      loading="lazy"
      decoding="async"
      onError={() => setIndiceExt((prev) => prev + 1)}
      className={className}
    />
  );
}
