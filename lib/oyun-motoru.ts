import { DeyimKarti, KartTuru } from './deyim-tipleri';

export const OYUN_SORU_SAYISI = 20;

export type OyunKaynakModu = 'karisik' | 'deyim' | 'atasozu';

export type OyunSoruModu =
  | 'karisik'
  | 'anlamdan_deyim'
  | 'deyimden_anlam'
  | 'cumle_tamamlama';

export type OyunSoruTipi = 'anlamdan_deyim' | 'deyimden_anlam' | 'cumle_tamamlama';

export interface OyunRumuz {
  id: string;
  ad: string;
  ikon: 'owl' | 'fox' | 'eagle' | 'lion' | 'turtle' | 'dolphin' | 'bee' | 'deer';
}

export const OYUN_RUMUZLARI: OyunRumuz[] = [
  { id: 'baykus', ad: 'Bilge Baykuş', ikon: 'owl' },
  { id: 'tilki', ad: 'Altın Tilki', ikon: 'fox' },
  { id: 'kartal', ad: 'Hızlı Kartal', ikon: 'eagle' },
  { id: 'aslan', ad: 'Cesur Aslan', ikon: 'lion' },
  { id: 'kaplumbaga', ad: 'Sabırlı Kaplumbağa', ikon: 'turtle' },
  { id: 'yunus', ad: 'Neşeli Yunus', ikon: 'dolphin' },
  { id: 'ari', ad: 'Çalışkan Arı', ikon: 'bee' },
  { id: 'geyik', ad: 'Usta Geyik', ikon: 'deer' },
];

export interface OyunSorusu {
  sira: number;
  tur: KartTuru;
  tip: OyunSoruTipi;
  yonerge: string;
  soruMetni: string;
  ipucuKategori: string;
  hedefKart: DeyimKarti;
  secenekler: string[];
  dogruIndeks: number;
  aciklama: string;
}

export interface PuanKaydiVeri {
  id: string;
  ownerId: string;
  rumuz: string;
  ikon: string;
  puan: number;
  dogruSayisi: number;
  yanlisSayisi: number;
  enYuksekSeri: number;
  sureSaniye: number;
  kategori: string;
  gorunur: boolean;
  yerel?: boolean;
  createdAtMs?: number;
}

function karistir<T>(dizi: T[]): T[] {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const gecici = kopya[i];
    kopya[i] = kopya[j];
    kopya[j] = gecici;
  }
  return kopya;
}

function ornekCumledeGizle(ornek: string, ifade: string): string | null {
  const kelimeler = ifade
    .toLocaleLowerCase('tr')
    .replace(/[.,!?;:'"()]/g, '')
    .split(/\s+/)
    .filter((k) => k.length >= 3);

  if (kelimeler.length < 2) return null;

  const ornekLower = ornek.toLocaleLowerCase('tr');
  const ilkKok = kelimeler[0].slice(0, Math.min(4, kelimeler[0].length));
  const sonKok = kelimeler[kelimeler.length - 1].slice(
    0,
    Math.min(4, kelimeler[kelimeler.length - 1].length)
  );

  const basIndeks = ornekLower.indexOf(ilkKok);
  const sonIndeks = ornekLower.indexOf(sonKok, Math.max(0, basIndeks));

  if (basIndeks === -1 || sonIndeks === -1 || sonIndeks - basIndeks > 56) {
    return null;
  }

  let bitis = sonIndeks + sonKok.length;
  while (bitis < ornek.length && /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(ornek[bitis])) {
    bitis++;
  }

  const onceki = ornek.slice(0, basIndeks).trimEnd();
  const sonraki = ornek.slice(bitis).trimStart();
  const bosluk = '________';

  return `${onceki ? `${onceki} ` : ''}${bosluk}${sonraki ? ` ${sonraki}` : ''}`.trim();
}

export function oyunSorulariUret(
  deyimKartlari: DeyimKarti[],
  atasozuKartlari: DeyimKarti[],
  kaynakModu: OyunKaynakModu,
  secilenKategori: string,
  soruModu: OyunSoruModu,
  soruSayisi: number = OYUN_SORU_SAYISI
): OyunSorusu[] {
  const deyimlerTurlu = deyimKartlari.map((k) => ({ ...k, tur: 'deyim' as KartTuru }));
  const atasozleriTurlu = atasozuKartlari.map((k) => ({
    ...k,
    tur: 'atasozu' as KartTuru,
  }));

  let tumHavuz: DeyimKarti[];
  if (kaynakModu === 'deyim') {
    tumHavuz = deyimlerTurlu;
  } else if (kaynakModu === 'atasozu') {
    tumHavuz = atasozleriTurlu;
  } else {
    tumHavuz = [...deyimlerTurlu, ...atasozleriTurlu];
  }

  const filtreliHavuz =
    secilenKategori === 'Tümü'
      ? tumHavuz
      : tumHavuz.filter((k) => k.kategori === secilenKategori);

  let hedefKartlar: DeyimKarti[] = [];

  if (kaynakModu === 'karisik' && secilenKategori === 'Tümü') {
    // Karışık modda dengeli şekilde deyim ve atasözü seç
    const yari = Math.floor(soruSayisi / 2);
    const secilenDeyimler = karistir(deyimlerTurlu).slice(0, yari);
    const secilenAtasozleri = karistir(atasozleriTurlu).slice(0, soruSayisi - yari);
    hedefKartlar = karistir([...secilenDeyimler, ...secilenAtasozleri]);
  } else {
    const birincil = karistir(filtreliHavuz);
    const yedek = karistir(
      tumHavuz.filter(
        (k) => !birincil.some((b) => b.id === k.id && b.tur === k.tur)
      )
    );
    hedefKartlar = [...birincil, ...yedek].slice(0, soruSayisi);
  }

  const modSirasi: OyunSoruTipi[] = [
    'anlamdan_deyim',
    'deyimden_anlam',
    'cumle_tamamlama',
  ];

  return hedefKartlar.map((hedef, index) => {
    const hedefTur: KartTuru = hedef.tur === 'atasozu' ? 'atasozu' : 'deyim';
    const sozEtiketi = hedefTur === 'atasozu' ? 'atasözü' : 'deyim';

    let tip: OyunSoruTipi =
      soruModu === 'karisik' ? modSirasi[index % modSirasi.length] : soruModu;

    let gizliCumle: string | null = null;
    if (tip === 'cumle_tamamlama' && hedef.ornek) {
      gizliCumle = ornekCumledeGizle(hedef.ornek, hedef.deyim);
    }
    if (tip === 'cumle_tamamlama' && !gizliCumle) {
      tip = index % 2 === 0 ? 'anlamdan_deyim' : 'deyimden_anlam';
    }

    // Çeldiricileri aynı türdeki (deyim veya atasözü) kartlardan seç
    const ayniTurHavuz =
      hedefTur === 'atasozu' ? atasozleriTurlu : deyimlerTurlu;

    const ayniKatAdaylar = ayniTurHavuz.filter(
      (k) => k.id !== hedef.id && k.kategori === hedef.kategori
    );
    const digerAdaylar = ayniTurHavuz.filter(
      (k) => k.id !== hedef.id && k.kategori !== hedef.kategori
    );
    const celdiriciHavuzu = [...karistir(ayniKatAdaylar), ...karistir(digerAdaylar)];

    const benzersizCeldiriciler: DeyimKarti[] = [];
    const gorulen = new Set<string>([
      tip === 'deyimden_anlam' ? hedef.anlam : hedef.deyim,
    ]);

    for (const aday of celdiriciHavuzu) {
      const metin = tip === 'deyimden_anlam' ? aday.anlam : aday.deyim;
      if (!gorulen.has(metin)) {
        gorulen.add(metin);
        benzersizCeldiriciler.push(aday);
        if (benzersizCeldiriciler.length === 3) break;
      }
    }

    const dogruCevap = tip === 'deyimden_anlam' ? hedef.anlam : hedef.deyim;
    const secenekler = karistir([
      dogruCevap,
      ...benzersizCeldiriciler.map((c) =>
        tip === 'deyimden_anlam' ? c.anlam : c.deyim
      ),
    ]);
    const dogruIndeks = secenekler.indexOf(dogruCevap);

    let yonerge = `Aşağıdaki açıklamaya karşılık gelen ${sozEtiketi} seçin.`;
    if (hedefTur === 'atasozu') {
      yonerge = 'Aşağıdaki öğüde veya açıklamaya karşılık gelen atasözünü seçin.';
    } else {
      yonerge = 'Aşağıdaki açıklamaya karşılık gelen deyimi seçin.';
    }

    let soruMetni = hedef.anlam;

    if (tip === 'deyimden_anlam') {
      yonerge =
        hedefTur === 'atasozu'
          ? 'Verilen atasözünün doğru anlamını seçin.'
          : 'Verilen deyimin doğru anlamını seçin.';
      soruMetni = hedef.deyim;
    } else if (tip === 'cumle_tamamlama' && gizliCumle) {
      yonerge =
        hedefTur === 'atasozu'
          ? 'Cümledeki boşluğu en uygun atasözüyle tamamlayın.'
          : 'Cümledeki boşluğu en uygun deyimle tamamlayın.';
      soruMetni = gizliCumle;
    }

    return {
      sira: index + 1,
      tur: hedefTur,
      tip,
      yonerge,
      soruMetni,
      ipucuKategori: hedef.kategori,
      hedefKart: hedef,
      secenekler,
      dogruIndeks,
      aciklama: `${hedef.deyim}: ${hedef.anlam}`,
    };
  });
}

let ortakAudioCtx: AudioContext | null = null;

export function oyunSesiCal(
  efekt: 'dogru' | 'yanlis' | 'bitis' | 'basla',
  aktif: boolean
) {
  if (!aktif || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!ortakAudioCtx) {
      ortakAudioCtx = new AudioCtx();
    }
    if (ortakAudioCtx.state === 'suspended') {
      void ortakAudioCtx.resume();
    }

    const simdi = ortakAudioCtx.currentTime;
    const notaCal = (
      frekans: number,
      baslangic: number,
      sure: number,
      tip: OscillatorType,
      kazanc: number
    ) => {
      if (!ortakAudioCtx) return;
      const osc = ortakAudioCtx.createOscillator();
      const gain = ortakAudioCtx.createGain();
      osc.type = tip;
      osc.frequency.setValueAtTime(frekans, baslangic);
      gain.gain.setValueAtTime(0.0001, baslangic);
      gain.gain.exponentialRampToValueAtTime(kazanc, baslangic + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, baslangic + sure);
      osc.connect(gain);
      gain.connect(ortakAudioCtx.destination);
      osc.start(baslangic);
      osc.stop(baslangic + sure + 0.02);
    };

    if (efekt === 'basla') {
      notaCal(440, simdi, 0.1, 'sine', 0.07);
      notaCal(554.37, simdi + 0.08, 0.14, 'sine', 0.07);
    } else if (efekt === 'dogru') {
      notaCal(523.25, simdi, 0.11, 'triangle', 0.09);
      notaCal(659.25, simdi + 0.09, 0.16, 'triangle', 0.09);
    } else if (efekt === 'yanlis') {
      notaCal(260, simdi, 0.14, 'sawtooth', 0.04);
      notaCal(210, simdi + 0.1, 0.18, 'sawtooth', 0.04);
    } else if (efekt === 'bitis') {
      notaCal(523.25, simdi, 0.12, 'triangle', 0.09);
      notaCal(659.25, simdi + 0.1, 0.12, 'triangle', 0.09);
      notaCal(783.99, simdi + 0.2, 0.24, 'triangle', 0.1);
    }
  } catch {
    // Ses bağlamı engellenirse sessizce devam et
  }
}
