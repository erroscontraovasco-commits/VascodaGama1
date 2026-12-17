import React from 'react';

interface HighlightTextProps {
  texto: string;
  termo?: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function HighlightText({ texto, termo }: HighlightTextProps) {
  const buscaLimpa = termo?.trim() ?? '';
  if (!buscaLimpa) {
    return <>{texto}</>;
  }

  const regex = new RegExp(`(${escapeRegExp(buscaLimpa)})`, 'gi');
  const partes = texto.split(regex);

  if (partes.length === 1) {
    return <>{texto}</>;
  }

  const buscaLower = buscaLimpa.toLowerCase();

  return (
    <>
      {partes.map((parte, idx) =>
        parte.toLowerCase() === buscaLower ? (
          <mark
            key={`${idx}-${parte}`}
            className="bg-[#EAB308]/25 text-[#FDE047] px-0.5 rounded-sm font-semibold"
          >
            {parte}
          </mark>
        ) : (
          <React.Fragment key={`${idx}-${parte}`}>{parte}</React.Fragment>
        )
      )}
    </>
  );
}
