'use client';

import React from 'react';
import { DeyimKarti } from '@/lib/deyim-tipleri';
import { sahneElemanlariUret } from '@/lib/svg-cizim';

interface DeyimIlustrasyonProps {
  kart: DeyimKarti;
  className?: string;
}

const SVG_ATTR_HARITASI: Record<string, string> = {
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'text-anchor': 'textAnchor',
  'fill-opacity': 'fillOpacity',
};

function reactSvgProps(attrs: Record<string, string | number>): Record<string, string | number> {
  const cikti: Record<string, string | number> = {};
  for (const [anahtar, deger] of Object.entries(attrs)) {
    const reactAnahtar = SVG_ATTR_HARITASI[anahtar] ?? anahtar;
    cikti[reactAnahtar] = deger;
  }
  return cikti;
}

export default function DeyimIlustrasyon({
  kart,
  className = '',
}: DeyimIlustrasyonProps) {
  const elemanlar = sahneElemanlariUret(
    kart.sahne,
    kart.karakter,
    kart.deyim,
    kart.anlam
  );

  return (
    <svg
      viewBox="0 0 220 156"
      className={className}
      role="img"
      aria-label={`${kart.deyim} illüstrasyonu`}
    >
      {elemanlar.map((el, idx) => {
        const key = `${kart.id}-${idx}`;
        const props = reactSvgProps(el.attrs);
        if (el.tag === 'rect') return <rect key={key} {...props} />;
        if (el.tag === 'circle') return <circle key={key} {...props} />;
        if (el.tag === 'ellipse') return <ellipse key={key} {...props} />;
        if (el.tag === 'path') return <path key={key} {...props} />;
        if (el.tag === 'line') return <line key={key} {...props} />;
        if (el.tag === 'polygon') return <polygon key={key} {...props} />;
        if (el.tag === 'text') {
          return (
            <text key={key} {...props}>
              {el.text}
            </text>
          );
        }
        return null;
      })}
    </svg>
  );
}
