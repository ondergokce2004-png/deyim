'use client';

import React from 'react';
import { Check } from 'lucide-react';
import {
  DeyimKarti,
  KART_RENK_TEMALARI,
  KartStilModu,
} from '@/lib/deyim-tipleri';
import DeyimIlustrasyon from './DeyimIlustrasyon';

interface DeyimKartiGorunumProps {
  kart: DeyimKarti;
  stil: KartStilModu;
  ornekGoster: boolean;
  secili?: boolean;
  secimModu?: boolean;
  onKartTikla?: (kart: DeyimKarti) => void;
  onSecimDegistir?: (id: number) => void;
}

export default function DeyimKartiGorunum({
  kart,
  stil,
  ornekGoster,
  secili = false,
  secimModu = false,
  onKartTikla,
  onSecimDegistir,
}: DeyimKartiGorunumProps) {
  const tema = KART_RENK_TEMALARI[kart.renk];
  const uzunBaslik = kart.deyim.length > 34;

  return (
    <div
      onClick={() => {
        if (secimModu && onSecimDegistir) {
          onSecimDegistir(kart.id);
        } else if (onKartTikla) {
          onKartTikla(kart);
        }
      }}
      style={{ borderColor: tema.border }}
      className={`group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl border-[2.5px] bg-white p-3.5 transition-transform duration-150 hover:-translate-y-0.5 ${
        secili ? 'ring-4 ring-sky-500/30' : ''
      }`}
    >
      {secimModu && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSecimDegistir?.(kart.id);
          }}
          aria-label={secili ? 'Kart seçimini kaldır' : 'Kartı seç'}
          className={`absolute right-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-colors ${
            secili
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-300 bg-white/90 text-transparent group-hover:border-slate-400'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Başlık */}
      <div
        className={`flex items-start gap-2 ${
          stil === 'klasik' ? 'justify-center text-center' : ''
        }`}
      >
        {stil === 'numarali' && (
          <span
            style={{ backgroundColor: tema.badgeBg }}
            className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg px-2 py-0.5 text-xs font-bold text-white tabular-nums"
          >
            {kart.id}
          </span>
        )}
        <h3
          style={{ color: tema.title }}
          className={`font-display line-clamp-2 font-extrabold leading-tight ${
            uzunBaslik ? 'text-sm' : 'text-base'
          }`}
        >
          {kart.deyim}
        </h3>
      </div>

      {/* İllüstrasyon */}
      <div className="my-2 flex min-h-0 flex-1 items-center justify-center px-2">
        <DeyimIlustrasyon kart={kart} className="h-full max-h-[120px] w-full" />
      </div>

      {/* Anlam Kutusu */}
      <div
        style={{
          backgroundColor: tema.footerBg,
          borderColor: tema.footerBorder,
        }}
        className="rounded-xl border px-3 py-2 text-center"
      >
        <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
          {kart.anlam}
        </p>
        {ornekGoster && kart.ornek && (
          <p className="mt-1 line-clamp-1 text-[11px] italic text-slate-600">
            &ldquo;{kart.ornek}&rdquo;
          </p>
        )}
      </div>
    </div>
  );
}
