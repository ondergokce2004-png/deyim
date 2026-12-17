export type KartTuru = 'deyim' | 'atasozu';

export type KartRenkId =
  | 'turuncu'
  | 'mavi'
  | 'yesil'
  | 'pembe'
  | 'mor'
  | 'turkuaz';

export type DeyimKategori =
  | 'Sevinç ve Mutluluk'
  | 'Öfke ve Sinir'
  | 'Şaşkınlık ve Korku'
  | 'Dikkat ve Özen'
  | 'Çaba ve Çalışma'
  | 'Söz ve İletişim'
  | 'Sevgi ve Yardımlaşma'
  | 'Tutum ve Davranış';

export type AtasozuKategori =
  | 'Emek ve Çalışkanlık'
  | 'Birlik ve Dayanışma'
  | 'Bilgelik ve Deneyim'
  | 'Tutumluluk ve Sabır'
  | 'Dürüstlük ve Ahlak'
  | 'Söz ve İletişim'
  | 'Tedbir ve Öngörü'
  | 'Aile ve Dostluk';

export type KartKategori = DeyimKategori | AtasozuKategori;

export type SahneTipi =
  | 'sevinc_zil'
  | 'dikkat_yildiz'
  | 'ofke_buhar'
  | 'mutlu_kalp'
  | 'korku_hayalet'
  | 'ogut_dusunce'
  | 'zirve_bayrak'
  | 'sus_sir'
  | 'bakla_sir'
  | 'birikim_kumbara'
  | 'uzuntu_teselli'
  | 'gozden_dusme'
  | 'dinleme_okul'
  | 'kitap_bakis'
  | 'kalp_kirma'
  | 'kurek_dalga'
  | 'eski_pabuc'
  | 'hayal_kupa'
  | 'kibir_bulut'
  | 'kalabalik'
  | 'telas_kagit'
  | 'kaybolma_orman'
  | 'kazan_kafa'
  | 'acikma_zil'
  | 'pencere_bekleme'
  | 'saskinlik_unlem'
  | 'tembel_koltuk'
  | 'ates_puskurme'
  | 'titiz_buyutec'
  | 'el_ustunde'
  | 'firtina_uzuntu'
  | 'mahcup_kedi'
  | 'duygulanma_gozyasi'
  | 'istah_yemek'
  | 'hazirlik_kol'
  | 'basari_alkis'
  | 'yardim_el'
  | 'zaman_saat'
  | 'dostluk_kopru'
  | 'para_terazi';

export interface DeyimKarti {
  id: number;
  tur?: KartTuru;
  deyim: string;
  anlam: string;
  ornek?: string;
  kategori: KartKategori;
  sahne: SahneTipi;
  karakter: 'kiz' | 'erkek' | 'nesne';
  renk: KartRenkId;
  ozel?: boolean;
}

export interface KartRenkTema {
  id: KartRenkId;
  ad: string;
  border: string;
  title: string;
  badgeBg: string;
  footerBg: string;
  footerBorder: string;
  softBg: string;
}

export const KART_RENK_TEMALARI: Record<KartRenkId, KartRenkTema> = {
  turuncu: {
    id: 'turuncu',
    ad: 'Turuncu',
    border: '#EA580C',
    title: '#C2410C',
    badgeBg: '#EA580C',
    footerBg: '#FFF7ED',
    footerBorder: '#FDBA74',
    softBg: '#FFEDD5',
  },
  mavi: {
    id: 'mavi',
    ad: 'Mavi',
    border: '#2563EB',
    title: '#1D4ED8',
    badgeBg: '#2563EB',
    footerBg: '#EFF6FF',
    footerBorder: '#93C5FD',
    softBg: '#DBEAFE',
  },
  yesil: {
    id: 'yesil',
    ad: 'Yeşil',
    border: '#16A34A',
    title: '#15803D',
    badgeBg: '#16A34A',
    footerBg: '#F0FDF4',
    footerBorder: '#86EFAC',
    softBg: '#DCFCE7',
  },
  pembe: {
    id: 'pembe',
    ad: 'Pembe',
    border: '#DB2777',
    title: '#BE185D',
    badgeBg: '#DB2777',
    footerBg: '#FDF2F8',
    footerBorder: '#F9A8D4',
    softBg: '#FCE7F3',
  },
  mor: {
    id: 'mor',
    ad: 'Mor',
    border: '#7C3AED',
    title: '#6D28D9',
    badgeBg: '#7C3AED',
    footerBg: '#F5F3FF',
    footerBorder: '#C4B5FD',
    softBg: '#EDE9FE',
  },
  turkuaz: {
    id: 'turkuaz',
    ad: 'Turkuaz',
    border: '#0D9488',
    title: '#0F766E',
    badgeBg: '#0D9488',
    footerBg: '#F0FDFA',
    footerBorder: '#5EEAD4',
    softBg: '#CCFBF1',
  },
};

export const RENK_SIRASI: KartRenkId[] = [
  'turuncu',
  'mavi',
  'yesil',
  'pembe',
  'mor',
  'turkuaz',
];

export const KATEGORILER: DeyimKategori[] = [
  'Sevinç ve Mutluluk',
  'Öfke ve Sinir',
  'Şaşkınlık ve Korku',
  'Dikkat ve Özen',
  'Çaba ve Çalışma',
  'Söz ve İletişim',
  'Sevgi ve Yardımlaşma',
  'Tutum ve Davranış',
];

export const ATASOZU_KATEGORILERI: AtasozuKategori[] = [
  'Emek ve Çalışkanlık',
  'Birlik ve Dayanışma',
  'Bilgelik ve Deneyim',
  'Tutumluluk ve Sabır',
  'Dürüstlük ve Ahlak',
  'Söz ve İletişim',
  'Tedbir ve Öngörü',
  'Aile ve Dostluk',
];

export const TUM_KATEGORILER: KartKategori[] = Array.from(
  new Set<KartKategori>([...KATEGORILER, ...ATASOZU_KATEGORILERI])
);

export type KartStilModu = 'numarali' | 'klasik';
