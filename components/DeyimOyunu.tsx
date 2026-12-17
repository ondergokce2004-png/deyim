'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  LogIn,
  LogOut,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { DeyimKarti, KATEGORILER } from '@/lib/deyim-tipleri';
import { auth, db, logOut, signInWithGoogle } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-hata';
import {
  OYUN_RUMUZLARI,
  OYUN_SORU_SAYISI,
  OyunRumuz,
  OyunSoruModu,
  OyunSorusu,
  PuanKaydiVeri,
  oyunSesiCal,
  oyunSorulariUret,
} from '@/lib/oyun-motoru';
import DeyimIlustrasyon from './DeyimIlustrasyon';

type OyunAsamasi = 'BASLANGIC' | 'OYNANIYOR' | 'BITTI';

interface DeyimOyunuProps {
  kartlar: DeyimKarti[];
}

const YEREL_SKORLAR_KEY = 'deyim_oyunu_yerel_skorlar_v1';
const EMPTY_YEREL_SKORLAR: PuanKaydiVeri[] = [];
let cachedYerelRaw: string | null = null;
let cachedYerelParsed: PuanKaydiVeri[] = EMPTY_YEREL_SKORLAR;

function subscribeYerelSkorlar(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('yerel-skorlar-degisti', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('yerel-skorlar-degisti', callback);
  };
}

function getYerelSkorlarSnapshot(): PuanKaydiVeri[] {
  try {
    const raw = window.localStorage.getItem(YEREL_SKORLAR_KEY);
    if (raw === cachedYerelRaw) return cachedYerelParsed;
    cachedYerelRaw = raw;
    if (!raw) {
      cachedYerelParsed = EMPTY_YEREL_SKORLAR;
    } else {
      const parsed = JSON.parse(raw);
      cachedYerelParsed = Array.isArray(parsed) ? parsed : EMPTY_YEREL_SKORLAR;
    }
    return cachedYerelParsed;
  } catch {
    return EMPTY_YEREL_SKORLAR;
  }
}

function getYerelSkorlarServerSnapshot(): PuanKaydiVeri[] {
  return EMPTY_YEREL_SKORLAR;
}

function yerelSkorlariYaz(liste: PuanKaydiVeri[]) {
  try {
    const raw = JSON.stringify(liste);
    cachedYerelRaw = raw;
    cachedYerelParsed = liste;
    window.localStorage.setItem(YEREL_SKORLAR_KEY, raw);
    window.dispatchEvent(new Event('yerel-skorlar-degisti'));
  } catch {
    // Depolama doluysa sessizce geç
  }
}

function sureBicimle(saniye: number): string {
  const dk = Math.floor(saniye / 60);
  const sn = saniye % 60;
  return `${String(dk).padStart(2, '0')}:${String(sn).padStart(2, '0')}`;
}

export default function DeyimOyunu({ kartlar }: DeyimOyunuProps) {
  const [asama, setAsama] = useState<OyunAsamasi>('BASLANGIC');
  const [seciliKategori, setSeciliKategori] = useState<string>('Tümü');
  const [soruModu, setSoruModu] = useState<OyunSoruModu>('karisik');
  const [seciliRumuz, setSeciliRumuz] = useState<OyunRumuz>(OYUN_RUMUZLARI[0]);
  const [sesAcik, setSesAcik] = useState(true);

  const [sorular, setSorular] = useState<OyunSorusu[]>([]);
  const [soruIndeksi, setSoruIndeksi] = useState(0);
  const [secilenCevap, setSecilenCevap] = useState<number | null>(null);
  const [puan, setPuan] = useState(0);
  const [dogruSayisi, setDogruSayisi] = useState(0);
  const [yanlisSayisi, setYanlisSayisi] = useState(0);
  const [seri, setSeri] = useState(0);
  const [enYuksekSeri, setEnYuksekSeri] = useState(0);
  const [gecenSaniye, setGecenSaniye] = useState(0);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [girisYukleniyor, setGirisYukleniyor] = useState(false);
  const [girisHata, setGirisHata] = useState<string | null>(null);

  const [bulutSkorlar, setBulutSkorlar] = useState<PuanKaydiVeri[]>([]);
  const [listeYukleniyor, setListeYukleniyor] = useState(true);
  const [kayitDurumu, setKayitDurumu] = useState<
    'bosta' | 'kaydediliyor' | 'kaydedildi' | 'yerel' | 'hata'
  >('bosta');
  const [kayitHata, setKayitHata] = useState<string | null>(null);

  const yerelSkorlar = useSyncExternalStore(
    subscribeYerelSkorlar,
    getYerelSkorlarSnapshot,
    getYerelSkorlarServerSnapshot
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const path = 'puanlar';
    const q = query(
      collection(db, path),
      where('gorunur', '==', true),
      limit(100)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const veriler: PuanKaydiVeri[] = snap.docs.map((d) => {
          const raw = d.data();
          const ts = raw.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: d.id,
            ownerId: String(raw.ownerId ?? ''),
            rumuz: String(raw.rumuz ?? 'Oyuncu'),
            ikon: String(raw.ikon ?? 'owl'),
            puan: Number(raw.puan ?? 0),
            dogruSayisi: Number(raw.dogruSayisi ?? 0),
            yanlisSayisi: Number(raw.yanlisSayisi ?? 0),
            enYuksekSeri: Number(raw.enYuksekSeri ?? 0),
            sureSaniye: Number(raw.sureSaniye ?? 0),
            kategori: String(raw.kategori ?? 'Tümü'),
            gorunur: Boolean(raw.gorunur ?? true),
            createdAtMs: ts?.toMillis ? ts.toMillis() : 0,
          };
        });
        setBulutSkorlar(veriler);
        setListeYukleniyor(false);
      },
      (err) => {
        setListeYukleniyor(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady]);

  useEffect(() => {
    if (asama !== 'OYNANIYOR') return;
    const id = window.setInterval(() => {
      setGecenSaniye((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [asama]);

  const yeniOyunBaslat = useCallback(() => {
    const uretilen = oyunSorulariUret(
      kartlar,
      [],
      'deyim',
      seciliKategori,
      soruModu,
      OYUN_SORU_SAYISI
    );
    setSorular(uretilen);
    setSoruIndeksi(0);
    setSecilenCevap(null);
    setPuan(0);
    setDogruSayisi(0);
    setYanlisSayisi(0);
    setSeri(0);
    setEnYuksekSeri(0);
    setGecenSaniye(0);
    setKayitDurumu('bosta');
    setKayitHata(null);
    setAsama('OYNANIYOR');
    oyunSesiCal('basla', sesAcik);
  }, [kartlar, seciliKategori, soruModu, sesAcik]);

  const skoruKaydet = useCallback(
    async (
      finalPuan: number,
      finalDogru: number,
      finalYanlis: number,
      finalSeri: number,
      finalSure: number
    ) => {
      const temizRumuz = seciliRumuz.ad.slice(0, 32);
      const temizKategori = seciliKategori.slice(0, 40);
      const guvenliPuan = Math.min(5000, Math.max(0, Math.round(finalPuan)));
      const guvenliDogru = Math.min(20, Math.max(0, Math.round(finalDogru)));
      const guvenliYanlis = Math.min(
        20 - guvenliDogru,
        Math.max(0, Math.round(finalYanlis))
      );
      const guvenliSeri = Math.min(guvenliDogru, Math.max(0, Math.round(finalSeri)));
      const guvenliSure = Math.min(3600, Math.max(0, Math.round(finalSure)));

      if (user && user.emailVerified) {
        setKayitDurumu('kaydediliyor');
        setKayitHata(null);
        const path = 'puanlar';
        try {
          await addDoc(collection(db, path), {
            ownerId: user.uid,
            rumuz: temizRumuz,
            ikon: seciliRumuz.ikon,
            puan: guvenliPuan,
            dogruSayisi: guvenliDogru,
            yanlisSayisi: guvenliYanlis,
            enYuksekSeri: guvenliSeri,
            sureSaniye: guvenliSure,
            kategori: temizKategori,
            gorunur: true,
            createdAt: serverTimestamp(),
          });
          setKayitDurumu('kaydedildi');
        } catch (err) {
          setKayitDurumu('hata');
          setKayitHata(
            'Skor ortak sıralamaya yazılamadı. Yerel olarak saklandı.'
          );
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        const yerelKayit: PuanKaydiVeri = {
          id: `yerel-${Date.now()}`,
          ownerId: 'yerel',
          rumuz: temizRumuz,
          ikon: seciliRumuz.ikon,
          puan: guvenliPuan,
          dogruSayisi: guvenliDogru,
          yanlisSayisi: guvenliYanlis,
          enYuksekSeri: guvenliSeri,
          sureSaniye: guvenliSure,
          kategori: temizKategori,
          gorunur: true,
          yerel: true,
          createdAtMs: Date.now(),
        };
        const guncel = [yerelKayit, ...yerelSkorlar].slice(0, 20);
        yerelSkorlariYaz(guncel);
        setKayitDurumu('yerel');
      }
    },
    [seciliRumuz, seciliKategori, user, yerelSkorlar]
  );

  const aktifSoru = sorular[soruIndeksi] ?? null;

  const cevapSec = useCallback(
    (indeks: number) => {
      if (asama !== 'OYNANIYOR' || !aktifSoru || secilenCevap !== null) return;
      setSecilenCevap(indeks);
      const dogruMu = indeks === aktifSoru.dogruIndeks;

      if (dogruMu) {
        const yeniSeri = seri + 1;
        const seriBonusu = Math.min(100, (yeniSeri - 1) * 15);
        const kazanilan = 100 + seriBonusu;
        setPuan((p) => p + kazanilan);
        setDogruSayisi((d) => d + 1);
        setSeri(yeniSeri);
        setEnYuksekSeri((max) => Math.max(max, yeniSeri));
        oyunSesiCal('dogru', sesAcik);
      } else {
        setYanlisSayisi((y) => y + 1);
        setSeri(0);
        oyunSesiCal('yanlis', sesAcik);
      }
    },
    [asama, aktifSoru, secilenCevap, seri, sesAcik]
  );

  const sonrakiSoruyaGec = useCallback(() => {
    if (asama !== 'OYNANIYOR' || secilenCevap === null) return;
    if (soruIndeksi + 1 >= sorular.length) {
      setAsama('BITTI');
      oyunSesiCal('bitis', sesAcik);
      void skoruKaydet(puan, dogruSayisi, yanlisSayisi, enYuksekSeri, gecenSaniye);
    } else {
      setSoruIndeksi((i) => i + 1);
      setSecilenCevap(null);
    }
  }, [
    asama,
    secilenCevap,
    soruIndeksi,
    sorular.length,
    sesAcik,
    skoruKaydet,
    puan,
    dogruSayisi,
    yanlisSayisi,
    enYuksekSeri,
    gecenSaniye,
  ]);

  useEffect(() => {
    if (asama !== 'OYNANIYOR') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        cevapSec(idx);
      } else if (e.key === 'Enter' && secilenCevap !== null) {
        sonrakiSoruyaGec();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [asama, secilenCevap, cevapSec, sonrakiSoruyaGec]);

  const handleGoogleGiris = async () => {
    setGirisYukleniyor(true);
    setGirisHata(null);
    try {
      const sonuc = await signInWithGoogle();
      if (asama === 'BITTI' && kayitDurumu === 'yerel' && sonuc.user.emailVerified) {
        await addDoc(collection(db, 'puanlar'), {
          ownerId: sonuc.user.uid,
          rumuz: seciliRumuz.ad.slice(0, 32),
          ikon: seciliRumuz.ikon,
          puan: Math.min(5000, Math.max(0, Math.round(puan))),
          dogruSayisi: Math.min(20, Math.max(0, Math.round(dogruSayisi))),
          yanlisSayisi: Math.min(20 - dogruSayisi, Math.max(0, Math.round(yanlisSayisi))),
          enYuksekSeri: Math.min(dogruSayisi, Math.max(0, Math.round(enYuksekSeri))),
          sureSaniye: Math.min(3600, Math.max(0, Math.round(gecenSaniye))),
          kategori: seciliKategori.slice(0, 40),
          gorunur: true,
          createdAt: serverTimestamp(),
        });
        setKayitDurumu('kaydedildi');
      }
    } catch {
      setGirisHata('Google oturumu açılırken bir hata oluştu veya pencere kapatıldı.');
    } finally {
      setGirisYukleniyor(false);
    }
  };

  const handleSkorSil = async (kayit: PuanKaydiVeri) => {
    if (kayit.yerel) {
      const guncel = yerelSkorlar.filter((k) => k.id !== kayit.id);
      yerelSkorlariYaz(guncel);
      return;
    }
    if (!user || kayit.ownerId !== user.uid) return;
    const path = `puanlar/${kayit.id}`;
    try {
      await deleteDoc(doc(db, 'puanlar', kayit.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const birlesikSiralama = useMemo(() => {
    const tumu = [...bulutSkorlar, ...yerelSkorlar];
    return tumu
      .sort((a, b) => {
        if (b.puan !== a.puan) return b.puan - a.puan;
        if (b.dogruSayisi !== a.dogruSayisi) return b.dogruSayisi - a.dogruSayisi;
        return a.sureSaniye - b.sureSaniye;
      })
      .slice(0, 25);
  }, [bulutSkorlar, yerelSkorlar]);

  const basariYuzdesi =
    sorular.length > 0 ? Math.round((dogruSayisi / sorular.length) * 100) : 0;

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
      {/* Sol / Ana Oyun Alanı */}
      <section className="min-w-0 flex-1">
        {asama === 'BASLANGIC' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <p className="text-xs font-semibold text-sky-700">
                  20 Soruluk İnteraktif Deyim Yarışması
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-900 text-balance sm:text-3xl">
                  Deyim Bilgini Test Et ve Sıralamaya Gir
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  Her oyunda 20 rastgele deyim sorusu sorulur. Doğru cevaplar +100
                  puan kazandırır; art arda doğru bildikçe seri bonusu puanını
                  katlar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSesAcik((v) => !v)}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                {sesAcik ? (
                  <Volume2 className="h-4 w-4 text-sky-600" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-400" />
                )}
                {sesAcik ? 'Ses Efektleri Açık' : 'Ses Efektleri Kapalı'}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Soru Sayısı
                </span>
                <p className="font-display mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {OYUN_SORU_SAYISI} Soru
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {kartlar.length} kartlık arşivden seçilir
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Puanlama Sistemi
                </span>
                <p className="font-display mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  +100 Puan
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Seri başına +15 ekstra bonus (en fazla +100)
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Gizlilik İlkesi
                </span>
                <p className="font-display mt-1 text-xl font-bold text-slate-900">
                  Kişisel Veri Yok
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  İsim veya numara girmeden hazır rumuzla oyna
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-semibold text-slate-700">
                Sıralama Rumuzu Seç (Kişisel bilgi gerekmez)
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {OYUN_RUMUZLARI.map((r) => {
                  const aktif = seciliRumuz.id === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSeciliRumuz(r)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                        aktif
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{r.ad}</span>
                      {aktif && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="oyun-kategori"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Konu Kategorisi
                </label>
                <select
                  id="oyun-kategori"
                  value={seciliKategori}
                  onChange={(e) => setSeciliKategori(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-sky-600 focus:bg-white"
                >
                  <option value="Tümü">Tüm Kategoriler ({kartlar.length} deyim)</option>
                  {KATEGORILER.map((kat) => (
                    <option key={kat} value={kat}>
                      {kat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="oyun-soru-modu"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Soru Türü
                </label>
                <select
                  id="oyun-soru-modu"
                  value={soruModu}
                  onChange={(e) => setSoruModu(e.target.value as OyunSoruModu)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-sky-600 focus:bg-white"
                >
                  <option value="karisik">Karışık (Anlam, Deyim ve Cümle)</option>
                  <option value="anlamdan_deyim">Anlamdan Deyimi Bul</option>
                  <option value="deyimden_anlam">Deyimin Anlamını Bul</option>
                  <option value="cumle_tamamlama">Cümlede Boşluk Tamamla</option>
                </select>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-500">
                Klavyeden 1-4 tuşlarıyla şık seçebilir, Enter ile sonraki soruya
                geçebilirsiniz.
              </p>
              <button
                type="button"
                onClick={yeniOyunBaslat}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-sky-700"
              >
                <Play className="h-4 w-4" />
                Yeni Oyun Başlat (20 Soru)
              </button>
            </div>
          </motion.div>
        )}

        {asama === 'OYNANIYOR' && aktifSoru && (
          <motion.div
            key={`soru-${aktifSoru.sira}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-700 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-900">
                  <Gamepad2 className="h-4 w-4 text-sky-600" />
                  Soru {soruIndeksi + 1} / {sorular.length}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-sky-700">
                  <Trophy className="h-4 w-4" />
                  {puan} Puan
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-600">
                  <Flame className="h-4 w-4" />
                  Seri: {seri}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Clock className="h-4 w-4" />
                  {sureBicimle(gecenSaniye)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSesAcik((v) => !v)}
                  aria-label={sesAcik ? 'Sesi kapat' : 'Sesi aç'}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
                >
                  {sesAcik ? (
                    <Volume2 className="h-4 w-4 text-sky-600" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={yeniOyunBaslat}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Yeni Oyun Başlat
                </button>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-sky-600 transition-all duration-200"
                style={{
                  width: `${Math.round(
                    ((soruIndeksi + (secilenCevap !== null ? 1 : 0)) /
                      sorular.length) *
                      100
                  )}%`,
                }}
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[160px_1fr] md:items-center">
              <div className="mx-auto flex h-36 w-40 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <DeyimIlustrasyon
                  kart={aktifSoru.hedefKart}
                  className="h-full w-full"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {aktifSoru.ipucuKategori}
                  <span className="mx-2 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>{aktifSoru.yonerge}</span>
                </p>
                <h2 className="font-display mt-2 text-xl font-bold leading-snug text-slate-900 text-balance sm:text-2xl">
                  {aktifSoru.soruMetni}
                </h2>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {aktifSoru.secenekler.map((secenek, idx) => {
                const secildi = secilenCevap === idx;
                const dogruSecenek = idx === aktifSoru.dogruIndeks;
                const cevaplandi = secilenCevap !== null;

                let kartStili =
                  'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/40';
                if (cevaplandi) {
                  if (dogruSecenek) {
                    kartStili =
                      'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (secildi && !dogruSecenek) {
                    kartStili = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    kartStili = 'border-slate-200 bg-slate-50 text-slate-400';
                  }
                }

                return (
                  <button
                    key={`${aktifSoru.sira}-opt-${idx}`}
                    type="button"
                    disabled={cevaplandi}
                    onClick={() => cevapSec(idx)}
                    className={`flex min-h-[58px] items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors ${kartStili}`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{secenek}</span>
                    </span>

                    {cevaplandi && dogruSecenek && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {cevaplandi && secildi && !dogruSecenek && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {secilenCevap !== null && (
              <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {secilenCevap === aktifSoru.dogruIndeks ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Doğru Cevap!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-rose-700">
                        <XCircle className="h-4 w-4" />
                        Yanlış Cevap
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {aktifSoru.aciklama}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={sonrakiSoruyaGec}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                >
                  <span>
                    {soruIndeksi + 1 >= sorular.length
                      ? 'Sonuçları Gör'
                      : 'Sonraki Soru'}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {asama === 'BITTI' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                  <Award className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-sky-700">
                    {seciliRumuz.ad} · {seciliKategori}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    20 Soruluk Oyun Tamamlandı!
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={yeniOyunBaslat}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sky-700"
              >
                <RotateCcw className="h-4 w-4" />
                Yeni Oyun Başlat
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Toplam Puan
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-sky-700 tabular-nums">
                  {puan}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Doğru / Yanlış
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {dogruSayisi} / {yanlisSayisi}
                </p>
                <span className="text-xs text-slate-500 tabular-nums">
                  %{basariYuzdesi} başarı
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  En Yüksek Seri
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-amber-600 tabular-nums">
                  {enYuksekSeri}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="text-xs font-semibold text-slate-500">
                  Tamamlama Süresi
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {sureBicimle(gecenSaniye)}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              {kayitDurumu === 'kaydediliyor' && (
                <p className="text-xs font-semibold text-slate-700">
                  Puanınız ortak sıralamaya kaydediliyor...
                </p>
              )}
              {kayitDurumu === 'kaydedildi' && (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  Skorunuz ortak puan sıralamasına başarıyla eklendi.
                </div>
              )}
              {kayitDurumu === 'yerel' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-700">
                    Skorunuz bu cihazda kaydedildi. Diğer oyuncuların da
                    görebileceği ortak sıralamaya eklemek için Google ile giriş
                    yapabilirsiniz.
                  </p>
                  <button
                    type="button"
                    disabled={girisYukleniyor}
                    onClick={handleGoogleGiris}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Google ile Ortak Sıralamaya Ekle
                  </button>
                </div>
              )}
              {kayitDurumu === 'hata' && kayitHata && (
                <p className="text-xs font-semibold text-rose-700">{kayitHata}</p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={yeniOyunBaslat}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sky-700"
              >
                <Sparkles className="h-4 w-4" />
                Tekrar Oyna (Yeni 20 Soru)
              </button>
              <button
                type="button"
                onClick={() => setAsama('BASLANGIC')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Oyun Ayarlarına Dön
              </button>
            </div>
          </motion.div>
        )}
      </section>

      <aside className="w-full shrink-0 space-y-5 lg:w-[360px] xl:w-[390px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Ortak Sıralama Hesabı
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {user
                  ? `${seciliRumuz.ad} rumuzuyla ortak sıralamaya bağlı`
                  : 'Ortak sıralamaya puan yazmak için giriş yapın'}
              </p>
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => void logOut()}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Çıkış
              </button>
            ) : (
              <button
                type="button"
                disabled={girisYukleniyor || !authReady}
                onClick={handleGoogleGiris}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                <LogIn className="h-3.5 w-3.5" />
                Google ile Giriş
              </button>
            )}
          </div>
          {girisHata && (
            <p className="mt-2.5 text-xs font-medium text-rose-600">{girisHata}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Puanlama Sıralaması
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {birlesikSiralama.length} kayıt
            </span>
          </div>

          {listeYukleniyor ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Sıralama yükleniyor...
            </div>
          ) : birlesikSiralama.length === 0 ? (
            <div className="py-10 text-center">
              <Trophy className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                Henüz kayıtlı puan yok
              </p>
              <p className="mt-1 text-xs text-slate-500">
                20 soruluk ilk oyunu tamamlayarak sıralamanın başına geçebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="mt-3 max-h-[520px] divide-y divide-slate-100 overflow-y-auto pr-1">
              {birlesikSiralama.map((kayit, idx) => {
                const benimKaydim =
                  kayit.yerel || (user !== null && kayit.ownerId === user.uid);
                return (
                  <div
                    key={kayit.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-800'
                            : idx === 1
                              ? 'bg-slate-200 text-slate-800'
                              : idx === 2
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {kayit.rumuz}
                        </p>
                        <p className="truncate text-xs text-slate-500 tabular-nums">
                          {kayit.dogruSayisi}/20 doğru
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          {sureBicimle(kayit.sureSaniye)}
                          {kayit.yerel && (
                            <>
                              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span>Yerel</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-display text-sm font-bold text-sky-700 tabular-nums">
                        {kayit.puan}
                      </span>
                      {benimKaydim && (
                        <button
                          type="button"
                          onClick={() => void handleSkorSil(kayit)}
                          aria-label="Skor kaydını sil"
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
