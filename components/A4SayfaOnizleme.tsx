'use client';

import React from 'react';
import { DeyimKarti, KartStilModu } from '@/lib/deyim-tipleri';
import DeyimKartiGorunum from './DeyimKartiGorunum';

interface A4SayfaOnizlemeProps {
  kartlar: DeyimKarti[];
  sayfaNo: number;
  toplamSayfa: number;
  stil: KartStilModu;
  ornekGoster: boolean;
  sayfaAltBilgi: string;
  seciliIdler: Set<number>;
  secimModu: boolean;
  onKartTikla: (kart: DeyimKarti) => void;
  onSecimDegistir: (id: number) => void;
}

export default function A4SayfaOnizleme({
  kartlar,
  sayfaNo,
  toplamSayfa,
  stil,
  ornekGoster,
  sayfaAltBilgi,
  seciliIdler,
  secimModu,
  onKartTikla,
  onSecimDegistir,
}: A4SayfaOnizlemeProps) {
  return (
    <div className="a4-print-sheet mx-auto w-full max-w-[820px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {kartlar.map((kart) => (
          <div key={kart.id} className="h-[270px]">
            <DeyimKartiGorunum
              kart={kart}
              stil={stil}
              ornekGoster={ornekGoster}
              secili={seciliIdler.has(kart.id)}
              secimModu={secimModu}
              onKartTikla={onKartTikla}
              onSecimDegistir={onSecimDegistir}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
        <span>{sayfaAltBilgi || 'Türkçe Deyimler Etkinlik Seti'}</span>
        <span className="tabular-nums">
          Sayfa {sayfaNo} / {toplamSayfa}
        </span>
      </div>
    </div>
  );
}
