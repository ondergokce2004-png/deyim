'use client';

import React from 'react';
import { CheckSquare, Trash2, X } from 'lucide-react';
import {
  DeyimKarti,
  KART_RENK_TEMALARI,
  KartRenkId,
  KartStilModu,
  RENK_SIRASI,
} from '@/lib/deyim-tipleri';
import DeyimKartiGorunum from './DeyimKartiGorunum';

interface KartDetayModalProps {
  kart: DeyimKarti | null;
  stil: KartStilModu;
  secili: boolean;
  onKapat: () => void;
  onSecimDegistir: (id: number) => void;
  onRenkDegistir: (id: number, renk: KartRenkId) => void;
  onSil: (id: number) => void;
}

export default function KartDetayModal({
  kart,
  stil,
  secili,
  onKapat,
  onSecimDegistir,
  onRenkDegistir,
  onSil,
}: KartDetayModalProps) {
  if (!kart) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onKapat}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="text-xs font-semibold text-slate-500">
            <span>Kart #{kart.id}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>{kart.kategori}</span>
          </div>
          <button
            type="button"
            onClick={onKapat}
            aria-label="Kapat"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-auto mt-4 h-[290px] w-full max-w-[300px]">
          <DeyimKartiGorunum
            kart={kart}
            stil={stil}
            ornekGoster={true}
            secili={secili}
          />
        </div>

        {kart.ornek && (
          <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-center text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Örnek Cümle: </span>
            {kart.ornek}
          </p>
        )}

        <div className="mt-4">
          <span className="block text-xs font-semibold text-slate-600">
            Kart Rengini Değiştir
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {RENK_SIRASI.map((r) => {
              const tema = KART_RENK_TEMALARI[r];
              const aktif = kart.renk === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRenkDegistir(kart.id, r)}
                  style={{ borderColor: tema.border }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    aktif ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
                  }`}
                >
                  {tema.ad}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onSecimDegistir(kart.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              secili
                ? 'border-sky-600 bg-sky-50 text-sky-800'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckSquare className="h-4 w-4" />
            {secili ? 'PDF Seçiminden Çıkar' : 'Özel PDF İçin Seç'}
          </button>

          {kart.ozel && (
            <button
              type="button"
              onClick={() => {
                onSil(kart.id);
                onKapat();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Kartı Sil
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
