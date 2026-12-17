'use client';

import React, { useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import {
  DeyimKarti,
  DeyimKategori,
  KATEGORILER,
  RENK_SIRASI,
  SahneTipi,
} from '@/lib/deyim-tipleri';

interface YeniKartPaneliProps {
  acik: boolean;
  mevcutDeyimler: string[];
  sonrakiId: number;
  onKapat: () => void;
  onKartlarEkle: (yeniKartlar: DeyimKarti[]) => void;
}

export default function YeniKartPaneli({
  acik,
  mevcutDeyimler,
  sonrakiId,
  onKapat,
  onKartlarEkle,
}: YeniKartPaneliProps) {
  const [sekme, setSekme] = useState<'ai' | 'manuel'>('ai');
  const [konu, setKonu] = useState('Doğa, mevsimler ve yardımlaşma');
  const [adet, setAdet] = useState(6);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const [deyim, setDeyim] = useState('');
  const [anlam, setAnlam] = useState('');
  const [ornek, setOrnek] = useState('');
  const [kategori, setKategori] = useState<DeyimKategori>('Sevinç ve Mutluluk');

  if (!acik) return null;

  const aiIleUret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!konu.trim()) return;
    setYukleniyor(true);
    setHata(null);
    try {
      const res = await fetch('/api/deyim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          konu: konu.trim(),
          adet,
          mevcutlar: mevcutDeyimler.slice(-40),
        }),
      });
      const data = (await res.json()) as {
        kartlar?: Array<{
          deyim: string;
          anlam: string;
          ornek?: string;
          kategori: DeyimKategori;
          sahne: SahneTipi;
          karakter: 'kiz' | 'erkek' | 'nesne';
          renk: DeyimKarti['renk'];
        }>;
        hata?: string;
      };
      if (!res.ok || !data.kartlar) {
        throw new Error(data.hata || 'Kartlar üretilemedi.');
      }

      const eklenenler: DeyimKarti[] = data.kartlar.map((k, idx) => ({
        id: sonrakiId + idx,
        deyim: k.deyim,
        anlam: k.anlam,
        ornek: k.ornek,
        kategori: k.kategori,
        sahne: k.sahne,
        karakter: k.karakter,
        renk: k.renk,
        ozel: true,
      }));

      onKartlarEkle(eklenenler);
      onKapat();
    } catch (err: unknown) {
      setHata(
        err instanceof Error
          ? err.message
          : 'Kartlar oluşturulurken bir hata oluştu.'
      );
    } finally {
      setYukleniyor(false);
    }
  };

  const manuelEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deyim.trim() || !anlam.trim()) return;
    const yeni: DeyimKarti = {
      id: sonrakiId,
      deyim: deyim.trim(),
      anlam: anlam.trim(),
      ornek: ornek.trim() || undefined,
      kategori,
      sahne: 'dikkat_yildiz',
      karakter: 'kiz',
      renk: RENK_SIRASI[(sonrakiId - 1) % RENK_SIRASI.length],
      ozel: true,
    };
    onKartlarEkle([yeni]);
    setDeyim('');
    setAnlam('');
    setOrnek('');
    onKapat();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Yeni Deyim Kartı Ekle
          </h2>
          <button
            type="button"
            onClick={onKapat}
            aria-label="Kapat"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSekme('ai')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              sekme === 'ai'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            Otomatik Kart Üret
          </button>
          <button
            type="button"
            onClick={() => setSekme('manuel')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              sekme === 'manuel'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Kendin Yaz
          </button>
        </div>

        {sekme === 'ai' ? (
          <form onSubmit={aiIleUret} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="ai-konu"
                className="block text-xs font-semibold text-slate-700"
              >
                Konu veya Tema
              </label>
              <input
                id="ai-konu"
                type="text"
                required
                value={konu}
                onChange={(e) => setKonu(e.target.value)}
                placeholder="Örn: Dostluk, sabır, okul hayatı..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label
                htmlFor="ai-adet"
                className="block text-xs font-semibold text-slate-700"
              >
                Üretilecek Kart Sayısı
              </label>
              <select
                id="ai-adet"
                value={adet}
                onChange={(e) => setAdet(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-600"
              >
                <option value={3}>3 Kart</option>
                <option value={6}>6 Kart (1 A4 Sayfası)</option>
                <option value={12}>12 Kart (2 A4 Sayfası)</option>
              </select>
            </div>

            {hata && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {hata}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onKapat}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={yukleniyor}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
              >
                {yukleniyor && <Loader2 className="h-4 w-4 animate-spin" />}
                Kartları Oluştur
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={manuelEkle} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="manuel-deyim"
                className="block text-xs font-semibold text-slate-700"
              >
                Deyim
              </label>
              <input
                id="manuel-deyim"
                type="text"
                required
                value={deyim}
                onChange={(e) => setDeyim(e.target.value)}
                placeholder="Örn: Etekleri zil çalmak"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label
                htmlFor="manuel-anlam"
                className="block text-xs font-semibold text-slate-700"
              >
                Anlamı
              </label>
              <input
                id="manuel-anlam"
                type="text"
                required
                value={anlam}
                onChange={(e) => setAnlam(e.target.value)}
                placeholder="Kısa ve anlaşılır açıklama..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label
                htmlFor="manuel-ornek"
                className="block text-xs font-semibold text-slate-700"
              >
                Örnek Cümle (İsteğe bağlı)
              </label>
              <input
                id="manuel-ornek"
                type="text"
                value={ornek}
                onChange={(e) => setOrnek(e.target.value)}
                placeholder="Deyimin cümle içinde kullanımı..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label
                htmlFor="manuel-kat"
                className="block text-xs font-semibold text-slate-700"
              >
                Kategori
              </label>
              <select
                id="manuel-kat"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as DeyimKategori)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-600"
              >
                {KATEGORILER.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onKapat}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Kartı Ekle
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
