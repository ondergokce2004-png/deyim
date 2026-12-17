import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import {
  ATASOZU_KATEGORILERI,
  KATEGORILER,
  KartKategori,
  KartTuru,
  RENK_SIRASI,
  SahneTipi,
} from '@/lib/deyim-tipleri';
import { GEMINI_MODEL, SISTEM_TALIMATI } from '@/lib/talimat';

const GECERLI_SAHNELER: SahneTipi[] = [
  'sevinc_zil',
  'dikkat_yildiz',
  'ofke_buhar',
  'mutlu_kalp',
  'korku_hayalet',
  'ogut_dusunce',
  'zirve_bayrak',
  'sus_sir',
  'bakla_sir',
  'birikim_kumbara',
  'uzuntu_teselli',
  'gozden_dusme',
  'dinleme_okul',
  'kitap_bakis',
  'kalp_kirma',
  'kurek_dalga',
  'eski_pabuc',
  'hayal_kupa',
  'kibir_bulut',
  'kalabalik',
  'telas_kagit',
  'kaybolma_orman',
  'kazan_kafa',
  'acikma_zil',
  'pencere_bekleme',
  'saskinlik_unlem',
  'tembel_koltuk',
  'ates_puskurme',
  'titiz_buyutec',
  'el_ustunde',
  'firtina_uzuntu',
  'mahcup_kedi',
  'duygulanma_gozyasi',
  'istah_yemek',
  'hazirlik_kol',
  'basari_alkis',
  'yardim_el',
  'zaman_saat',
  'dostluk_kopru',
  'para_terazi',
];

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { hata: 'Sunucu API anahtarı yapılandırılmamış.' },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      konu?: string;
      adet?: number;
      mevcutlar?: string[];
      tur?: KartTuru;
    };

    const tur: KartTuru = body.tur === 'atasozu' ? 'atasozu' : 'deyim';
    const gecerliKategoriler: KartKategori[] =
      tur === 'atasozu' ? ATASOZU_KATEGORILERI : KATEGORILER;
    const varsayilanKategori: KartKategori =
      tur === 'atasozu' ? 'Bilgelik ve Deneyim' : 'Tutum ve Davranış';

    const konu = String(body.konu ?? '').trim().slice(0, 120);
    const adet = Math.min(12, Math.max(1, Number(body.adet ?? 6)));
    const mevcutListe = Array.isArray(body.mevcutlar)
      ? body.mevcutlar.slice(-40).map((d) => String(d).slice(0, 80))
      : [];

    if (!konu) {
      return NextResponse.json(
        { hata: 'Lütfen kart üretilecek bir konu veya tema girin.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const turEtiketi = tur === 'atasozu' ? 'atasözü' : 'deyim';
    const kullaniciIstegi = `İstenen kart türü: Türkçe ${turEtiketi} (yalnızca ${turEtiketi} üret)
Konu / Tema: "${konu}"
İstenen adet: ${adet}
Geçerli kategoriler: ${gecerliKategoriler.join(', ')}
Şu sahne tiplerinden en uygununu seç: ${GECERLI_SAHNELER.join(', ')}
Mümkünse şu mevcut kayıtlardan farklı olanları seç: ${mevcutListe.join(', ')}`;

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: kullaniciIstegi,
      system_instruction: SISTEM_TALIMATI,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              deyim: { type: 'string' },
              anlam: { type: 'string' },
              ornek: { type: 'string' },
              kategori: { type: 'string', enum: gecerliKategoriler },
              sahne: { type: 'string', enum: GECERLI_SAHNELER },
              karakter: { type: 'string', enum: ['kiz', 'erkek', 'nesne'] },
            },
            required: ['deyim', 'anlam', 'ornek', 'kategori', 'sahne', 'karakter'],
          },
        },
      },
    });

    const hamMetin = interaction.output_text?.trim() || '[]';
    const uretilen = JSON.parse(hamMetin) as Array<{
      deyim?: string;
      anlam?: string;
      ornek?: string;
      kategori?: string;
      sahne?: string;
      karakter?: string;
    }>;

    const kartlar = uretilen
      .filter((k) => k && k.deyim && k.anlam)
      .slice(0, adet)
      .map((k, idx) => {
        const kategori: KartKategori = gecerliKategoriler.includes(
          k.kategori as KartKategori
        )
          ? (k.kategori as KartKategori)
          : varsayilanKategori;

        const sahne: SahneTipi = GECERLI_SAHNELER.includes(k.sahne as SahneTipi)
          ? (k.sahne as SahneTipi)
          : 'ogut_dusunce';

        const karakter =
          k.karakter === 'kiz' || k.karakter === 'erkek' || k.karakter === 'nesne'
            ? k.karakter
            : 'kiz';

        return {
          tur,
          deyim: String(k.deyim).trim().slice(0, 88),
          anlam: String(k.anlam).trim().slice(0, 150),
          ornek: k.ornek ? String(k.ornek).trim().slice(0, 170) : '',
          kategori,
          sahne,
          karakter,
          renk: RENK_SIRASI[idx % RENK_SIRASI.length],
        };
      });

    return NextResponse.json({ kartlar });
  } catch (error) {
    console.error('Gemini kart üretim hatası:', error);
    return NextResponse.json(
      { hata: 'Kartlar üretilirken sunucu tarafında bir hata oluştu.' },
      { status: 500 }
    );
  }
}
