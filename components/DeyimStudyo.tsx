'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Gamepad2,
  Grid2x2,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DeyimKarti,
  DeyimKategori,
  KATEGORILER,
  KartRenkId,
  KartStilModu,
} from '@/lib/deyim-tipleri';
import { VARSAYILAN_DEYIMLER } from '@/lib/deyimler-verisi';
import { pdfOlusturVeIndir } from '@/lib/pdf-disa-aktar';
import A4SayfaOnizleme from './A4SayfaOnizleme';
import DeyimKartiGorunum from './DeyimKartiGorunum';
import YeniKartPaneli from './YeniKartPaneli';
import KartDetayModal from './KartDetayModal';
import DeyimOyunu from './DeyimOyunu';
import OyunHataSiniri from './OyunHataSiniri';

const OZEL_KARTLAR_STORAGE_KEY = 'deyim_kartlari_ozel_v1';
const EMPTY_OZEL_KARTLAR: DeyimKarti[] = [];
let cachedOzelRaw: string | null = null;
let cachedOzelParsed: DeyimKarti[] = EMPTY_OZEL_KARTLAR;

function subscribeOzelKartlar(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('ozel-kartlar-degisti', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('ozel-kartlar-degisti', callback);
  };
}

function getOzelKartlarSnapshot(): DeyimKarti[] {
  try {
    const raw = window.localStorage.getItem(OZEL_KARTLAR_STORAGE_KEY);
    if (raw === cachedOzelRaw) return cachedOzelParsed;
    cachedOzelRaw = raw;
    if (!raw) {
      cachedOzelParsed = EMPTY_OZEL_KARTLAR;
    } else {
      const parsed = JSON.parse(raw);
      cachedOzelParsed = Array.isArray(parsed) ? parsed : EMPTY_OZEL_KARTLAR;
    }
    return cachedOzelParsed;
  } catch {
    return EMPTY_OZEL_KARTLAR;
  }
}

function getOzelKartlarServerSnapshot(): DeyimKarti[] {
  return EMPTY_OZEL_KARTLAR;
}

function ozelKartlariYaz(ozel: DeyimKarti[]) {
  try {
    const raw = JSON.stringify(ozel);
    cachedOzelRaw = raw;
    cachedOzelParsed = ozel;
    window.localStorage.setItem(OZEL_KARTLAR_STORAGE_KEY, raw);
    window.dispatchEvent(new Event('ozel-kartlar-degisti'));
  } catch {
    // Depolama kotası aşılırsa sessizce geç
  }
}

export default function DeyimStudyo() {
  const ozelKartlar = useSyncExternalStore(
    subscribeOzelKartlar,
    getOzelKartlarSnapshot,
    getOzelKartlarServerSnapshot
  );
  const [renkGecersizKilma, setRenkGecersizKilma] = useState<
    Record<number, KartRenkId>
  >({});

  const kartlar = useMemo(() => {
    const birlesik = [...VARSAYILAN_DEYIMLER, ...ozelKartlar];
    if (Object.keys(renkGecersizKilma).length === 0) return birlesik;
    return birlesik.map((k) =>
      renkGecersizKilma[k.id] ? { ...k, renk: renkGecersizKilma[k.id] } : k
    );
  }, [ozelKartlar, renkGecersizKilma]);

  const [bolum, setBolum] = useState<'studyo' | 'oyun'>('studyo');
  const [arama, setArama] = useState('');
  const [aktifKategori, setAktifKategori] = useState<'Tümü' | DeyimKategori>('Tümü');
  const [gorunum, setGorunum] = useState<'a4' | 'katalog'>('a4');
  const [stil, setStil] = useState<KartStilModu>('numarali');
  const [ornekGoster, setOrnekGoster] = useState(false);
  const [sayfaAltBilgi, setSayfaAltBilgi] = useState('Türkçe Deyimler Etkinlik Seti');
  const [mevcutSayfa, setMevcutSayfa] = useState(1);

  const [secimModu, setSecimModu] = useState(false);
  const [seciliIdler, setSeciliIdler] = useState<Set<number>>(new Set());

  const [yeniKartAcik, setYeniKartAcik] = useState(false);
  const [detayKart, setDetayKart] = useState<DeyimKarti | null>(null);

  const [pdfDurum, setPdfDurum] = useState<{
    hazirlaniyor: boolean;
    mevcut: number;
    toplam: number;
    hata: string | null;
  }>({
    hazirlaniyor: false,
    mevcut: 0,
    toplam: 0,
    hata: null,
  });

  const filtrelenmisKartlar = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase('tr');
    return kartlar.filter((k) => {
      if (aktifKategori !== 'Tümü' && k.kategori !== aktifKategori) return false;
      if (!q) return true;
      return (
        k.deyim.toLocaleLowerCase('tr').includes(q) ||
        k.anlam.toLocaleLowerCase('tr').includes(q) ||
        String(k.id) === q
      );
    });
  }, [kartlar, arama, aktifKategori]);

  const sayfaBasiKart = gorunum === 'a4' ? 6 : 18;
  const toplamSayfa = Math.max(
    1,
    Math.ceil(filtrelenmisKartlar.length / sayfaBasiKart)
  );

  const guvenliSayfa = Math.min(mevcutSayfa, toplamSayfa);

  const sayfaKartlari = useMemo(() => {
    const bas = (guvenliSayfa - 1) * sayfaBasiKart;
    return filtrelenmisKartlar.slice(bas, bas + sayfaBasiKart);
  }, [filtrelenmisKartlar, guvenliSayfa, sayfaBasiKart]);

  const a4ToplamSayfa = Math.max(1, Math.ceil(filtrelenmisKartlar.length / 6));

  const kategoriSayilari = useMemo(() => {
    const sayac: Record<string, number> = { Tümü: kartlar.length };
    for (const kat of KATEGORILER) sayac[kat] = 0;
    for (const k of kartlar) {
      sayac[k.kategori] = (sayac[k.kategori] ?? 0) + 1;
    }
    return sayac;
  }, [kartlar]);

  const handleKategoriSec = (kat: 'Tümü' | DeyimKategori) => {
    setAktifKategori(kat);
    setMevcutSayfa(1);
  };

  const handleAramaDegistir = (val: string) => {
    setArama(val);
    setMevcutSayfa(1);
  };

  const handleSecimDegistir = (id: number) => {
    setSeciliIdler((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSayfadakileriSec = () => {
    setSeciliIdler((prev) => {
      const next = new Set(prev);
      sayfaKartlari.forEach((k) => next.add(k.id));
      return next;
    });
  };

  const handleSecimiTemizle = () => {
    setSeciliIdler(new Set());
  };

  const handleKartlarEkle = (yeniKartlar: DeyimKarti[]) => {
    const guncelOzel = [...ozelKartlar, ...yeniKartlar];
    ozelKartlariYaz(guncelOzel);
    setAktifKategori('Tümü');
    setArama('');
    const yeniToplam = kartlar.length + yeniKartlar.length;
    setMevcutSayfa(Math.ceil(yeniToplam / sayfaBasiKart));
  };

  const handleRenkDegistir = (id: number, renk: KartRenkId) => {
    const ozelMi = ozelKartlar.some((k) => k.id === id);
    if (ozelMi) {
      ozelKartlariYaz(ozelKartlar.map((k) => (k.id === id ? { ...k, renk } : k)));
    } else {
      setRenkGecersizKilma((prev) => ({ ...prev, [id]: renk }));
    }
    setDetayKart((prev) => (prev && prev.id === id ? { ...prev, renk } : prev));
  };

  const handleKartSil = (id: number) => {
    ozelKartlariYaz(ozelKartlar.filter((k) => k.id !== id));
    setSeciliIdler((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handlePdfIndir = async (hedef: 'tumu' | 'sayfa' | 'secili') => {
    let indirilecek: DeyimKarti[] = [];
    let dosyaAdi = 'Deyim_Kartlari.pdf';

    if (hedef === 'sayfa') {
      const bas = (guvenliSayfa - 1) * sayfaBasiKart;
      indirilecek = filtrelenmisKartlar.slice(bas, bas + 6);
      dosyaAdi = `Deyim_Kartlari_Sayfa_${guvenliSayfa}.pdf`;
    } else if (hedef === 'secili') {
      indirilecek = kartlar.filter((k) => seciliIdler.has(k.id));
      dosyaAdi = `Secili_Deyim_Kartlari_${indirilecek.length}.pdf`;
    } else {
      indirilecek = filtrelenmisKartlar;
      dosyaAdi =
        aktifKategori === 'Tümü' && !arama.trim()
          ? `Tum_Deyim_Kartlari_${indirilecek.length}.pdf`
          : `Deyim_Kartlari_Filtreli_${indirilecek.length}.pdf`;
    }

    if (indirilecek.length === 0) return;

    const toplamPdfSayfa = Math.ceil(indirilecek.length / 6);
    setPdfDurum({
      hazirlaniyor: true,
      mevcut: 0,
      toplam: toplamPdfSayfa,
      hata: null,
    });

    try {
      await pdfOlusturVeIndir({
        kartlar: indirilecek,
        stil,
        sayfaAltBilgi,
        ornekGoster,
        dosyaAdi,
        onIlerleme: (mevcut, toplam) => {
          setPdfDurum({
            hazirlaniyor: true,
            mevcut,
            toplam,
            hata: null,
          });
        },
      });
      setPdfDurum({
        hazirlaniyor: false,
        mevcut: toplamPdfSayfa,
        toplam: toplamPdfSayfa,
        hata: null,
      });
    } catch (err: unknown) {
      setPdfDurum({
        hazirlaniyor: false,
        mevcut: 0,
        toplam: 0,
        hata:
          err instanceof Error
            ? err.message
            : 'PDF oluşturulurken bir hata oluştu.',
      });
    }
  };

  const sonrakiId =
    kartlar.reduce((max, k) => (k.id > max ? k.id : max), 0) + 1;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#calisma-alani"
            className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900"
          >
            Deyim Kartları Stüdyosu
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button
              type="button"
              onClick={() => {
                setBolum('studyo');
                setGorunum('a4');
              }}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-slate-900 hover:underline underline-offset-4"
            >
              A4 Önizleme
            </button>
            <button
              type="button"
              onClick={() => {
                setBolum('studyo');
                setGorunum('katalog');
              }}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-slate-900 hover:underline underline-offset-4"
            >
              Kart Arşivi
            </button>
            <button
              type="button"
              onClick={() => {
                setBolum('studyo');
                setYeniKartAcik(true);
              }}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-slate-900 hover:underline underline-offset-4"
            >
              Yeni Kart Ekle
            </button>
            <button
              type="button"
              onClick={() => setBolum('oyun')}
              className={`shrink-0 whitespace-nowrap transition-colors hover:text-slate-900 hover:underline underline-offset-4 ${
                bolum === 'oyun' ? 'font-semibold text-sky-700 underline' : ''
              }`}
            >
              Deyim Oyunu
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={pdfDurum.hazirlaniyor || filtrelenmisKartlar.length === 0}
              onClick={() => handlePdfIndir('tumu')}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-60"
            >
              {pdfDurum.hazirlaniyor ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>PDF İndir</span>
            </button>
          </div>
        </div>
      </header>

      <section className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
              Resimli Türkçe Deyim Kartları
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              <span className="font-semibold text-slate-800 tabular-nums">
                {kartlar.length} deyim kartı
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {Math.ceil(kartlar.length / 6)} A4 sayfası
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>Sayfada 6 kart düzeni</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setBolum('studyo')}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  bolum === 'studyo'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Kartlar ve PDF
              </button>
              <button
                type="button"
                onClick={() => setBolum('oyun')}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  bolum === 'oyun'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                Deyim Oyunu (20 Soru)
              </button>
            </div>

            {bolum === 'studyo' && (
              <button
                type="button"
                onClick={() => setYeniKartAcik(true)}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Sparkles className="h-4 w-4 text-sky-600" />
                Yeni Deyim Kartı Ekle
              </button>
            )}
          </div>
        </div>
      </section>

      {bolum === 'oyun' ? (
        <div id="calisma-alani">
          <OyunHataSiniri>
            <DeyimOyunu kartlar={kartlar} />
          </OyunHataSiniri>
        </div>
      ) : (
        <main
          id="calisma-alani"
          className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start"
        >
          <section className="min-w-0 flex-1">
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setGorunum('a4');
                    setMevcutSayfa(1);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    gorunum === 'a4'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  A4 Sayfa (6 Kart)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGorunum('katalog');
                    setMevcutSayfa(1);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    gorunum === 'katalog'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                  Kart Kataloğu
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSecimModu((v) => !v)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    secimModu
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  {secimModu ? 'Seçim Modu Açık' : 'Özel Kart Seç'}
                </button>

                {secimModu && (
                  <>
                    <button
                      type="button"
                      onClick={handleSayfadakileriSec}
                      className="whitespace-nowrap rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Sayfadakileri Seç
                    </button>
                    {seciliIdler.size > 0 && (
                      <button
                        type="button"
                        onClick={handleSecimiTemizle}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Temizle ({seciliIdler.size})
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={guvenliSayfa <= 1}
                  onClick={() => setMevcutSayfa((p) => Math.max(1, p - 1))}
                  aria-label="Önceki sayfa"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-1 px-1.5 text-xs font-semibold text-slate-700 tabular-nums">
                  <span>Sayfa</span>
                  <input
                    type="number"
                    min={1}
                    max={toplamSayfa}
                    value={guvenliSayfa}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        setMevcutSayfa(Math.min(Math.max(1, val), toplamSayfa));
                      }
                    }}
                    aria-label="Sayfa numarası"
                    className="w-12 rounded-md border border-slate-200 px-1.5 py-1 text-center text-xs font-bold text-slate-900 tabular-nums outline-none focus:border-sky-600"
                  />
                  <span className="text-slate-400">/ {toplamSayfa}</span>
                </div>

                <button
                  type="button"
                  disabled={guvenliSayfa >= toplamSayfa}
                  onClick={() =>
                    setMevcutSayfa((p) => Math.min(toplamSayfa, p + 1))
                  }
                  aria-label="Sonraki sayfa"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {filtrelenmisKartlar.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
                  Eşleşen deyim kartı bulunamadı
                </h2>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Arama sözcüğünü veya kategori filtresini temizleyerek tüm{' '}
                  {kartlar.length} karta dönebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setArama('');
                    setAktifKategori('Tümü');
                    setMevcutSayfa(1);
                  }}
                  className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Filtreleri Sıfırla
                </button>
              </div>
            ) : gorunum === 'a4' ? (
              <motion.div
                key={`a4-${guvenliSayfa}-${stil}-${aktifKategori}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
              >
                <A4SayfaOnizleme
                  kartlar={sayfaKartlari}
                  sayfaNo={guvenliSayfa}
                  toplamSayfa={a4ToplamSayfa}
                  stil={stil}
                  ornekGoster={ornekGoster}
                  sayfaAltBilgi={sayfaAltBilgi}
                  seciliIdler={seciliIdler}
                  secimModu={secimModu}
                  onKartTikla={(k) => setDetayKart(k)}
                  onSecimDegistir={handleSecimDegistir}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`katalog-${guvenliSayfa}-${stil}-${aktifKategori}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
              >
                {sayfaKartlari.map((kart) => (
                  <div key={kart.id} className="h-[286px]">
                    <DeyimKartiGorunum
                      kart={kart}
                      stil={stil}
                      ornekGoster={ornekGoster}
                      secili={seciliIdler.has(kart.id)}
                      secimModu={secimModu}
                      onKartTikla={(k) => setDetayKart(k)}
                      onSecimDegistir={handleSecimDegistir}
                    />
                  </div>
                ))}
              </motion.div>
            )}
          </section>

          <aside
            id="pdf-ayarlari"
            className="no-print w-full shrink-0 space-y-5 lg:w-[340px] xl:w-[360px]"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Kartları Filtrele
              </h2>

              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={arama}
                  onChange={(e) => handleAramaDegistir(e.target.value)}
                  placeholder="Deyim, anlam veya numara ara..."
                  aria-label="Deyim ara"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-sky-600 focus:bg-white"
                />
              </div>

              <div className="mt-4">
                <span className="text-xs font-semibold text-slate-500">
                  Konu Kategorileri
                </span>
                <div className="mt-2 grid grid-cols-1 gap-1">
                  {(['Tümü', ...KATEGORILER] as const).map((kat) => {
                    const aktif = aktifKategori === kat;
                    return (
                      <button
                        key={kat}
                        type="button"
                        onClick={() => handleKategoriSec(kat)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          aktif
                            ? 'bg-sky-50 text-sky-800'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{kat}</span>
                        <span
                          className={`tabular-nums ${
                            aktif ? 'text-sky-700' : 'text-slate-400'
                          }`}
                        >
                          {kategoriSayilari[kat] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Kart Tasarımı ve Düzen
              </h2>

              <div className="mt-3">
                <span className="block text-xs font-semibold text-slate-600">
                  Kart Görünüm Stili
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setStil('numarali')}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                      stil === 'numarali'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Numaralı Kart
                  </button>
                  <button
                    type="button"
                    onClick={() => setStil('klasik')}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                      stil === 'klasik'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Klasik Başlıklı
                  </button>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5">
                <span className="text-xs font-semibold text-slate-700">
                  Kartta örnek cümleyi göster
                </span>
                <input
                  type="checkbox"
                  checked={ornekGoster}
                  onChange={(e) => setOrnekGoster(e.target.checked)}
                  className="h-4 w-4 rounded accent-sky-600"
                />
              </label>

              <div className="mt-4">
                <label
                  htmlFor="alt-bilgi-input"
                  className="block text-xs font-semibold text-slate-600"
                >
                  A4 Sayfa Alt Bilgisi
                </label>
                <input
                  id="alt-bilgi-input"
                  type="text"
                  maxLength={60}
                  value={sayfaAltBilgi}
                  onChange={(e) => setSayfaAltBilgi(e.target.value)}
                  placeholder="Örn: Türkçe Deyimler Etkinlik Seti"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                PDF İndir ve Yazdır
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                A4 kağıdına sayfada 6 kart olacak şekilde yüksek çözünürlüklü PDF
                dosyası oluşturulur.
              </p>

              {pdfDurum.hazirlaniyor && (
                <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-900">
                    <span>PDF hazırlanıyor...</span>
                    <span className="tabular-nums">
                      {pdfDurum.mevcut} / {pdfDurum.toplam} sayfa
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sky-200">
                    <div
                      className="h-full bg-sky-600 transition-all duration-150"
                      style={{
                        width: `${
                          pdfDurum.toplam > 0
                            ? Math.round((pdfDurum.mevcut / pdfDurum.toplam) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {pdfDurum.hata && (
                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {pdfDurum.hata}
                </div>
              )}

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={
                    pdfDurum.hazirlaniyor || filtrelenmisKartlar.length === 0
                  }
                  onClick={() => handlePdfIndir('tumu')}
                  className="flex w-full items-center justify-between rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    {aktifKategori === 'Tümü' && !arama.trim()
                      ? 'Tüm Kartları PDF İndir'
                      : 'Filtreli Kartları PDF İndir'}
                  </span>
                  <span className="text-xs font-medium text-sky-100 tabular-nums">
                    {filtrelenmisKartlar.length} kart · {a4ToplamSayfa} syf
                  </span>
                </button>

                {seciliIdler.size > 0 && (
                  <button
                    type="button"
                    disabled={pdfDurum.hazirlaniyor}
                    onClick={() => handlePdfIndir('secili')}
                    className="flex w-full items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-800 transition-colors hover:bg-sky-100 disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CheckSquare className="h-4 w-4" />
                      Seçili Kartları PDF İndir
                    </span>
                    <span className="text-xs tabular-nums">
                      {seciliIdler.size} kart
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={pdfDurum.hazirlaniyor || sayfaKartlari.length === 0}
                  onClick={() => handlePdfIndir('sayfa')}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    Sadece Bu Sayfayı İndir
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Sayfa {guvenliSayfa}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <Printer className="h-4 w-4" />
                  Aktif Sayfayı Yazdır
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                Arşivi Genişlet
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                İsterseniz yeni konularda otomatik deyim kartları üretebilir veya
                kendi kartınızı ekleyebilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => setYeniKartAcik(true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Plus className="h-4 w-4 text-sky-600" />
                Yeni Deyim Kartı Ekle
              </button>
            </div>
          </aside>
        </main>
      )}

      <YeniKartPaneli
        acik={yeniKartAcik}
        mevcutDeyimler={kartlar.map((k) => k.deyim)}
        sonrakiId={sonrakiId}
        onKapat={() => setYeniKartAcik(false)}
        onKartlarEkle={handleKartlarEkle}
      />

      <KartDetayModal
        kart={detayKart}
        stil={stil}
        secili={detayKart ? seciliIdler.has(detayKart.id) : false}
        onKapat={() => setDetayKart(null)}
        onSecimDegistir={handleSecimDegistir}
        onRenkDegistir={handleRenkDegistir}
        onSil={handleKartSil}
      />
    </div>
  );
}
