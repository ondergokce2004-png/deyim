'use client';

import { jsPDF } from 'jspdf';
import {
  DeyimKarti,
  KART_RENK_TEMALARI,
  KartStilModu,
} from './deyim-tipleri';
import { sahneSvgMetniGetir } from './svg-cizim';

interface PdfDisaAktarSecenekleri {
  kartlar: DeyimKarti[];
  stil: KartStilModu;
  sayfaAltBilgi: string;
  ornekGoster: boolean;
  dosyaAdi: string;
  onIlerleme?: (mevcut: number, toplam: number) => void;
}

function yuvarlakDikdortgen(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function satirSar(
  ctx: CanvasRenderingContext2D,
  metin: string,
  maxWidth: number
): string[] {
  const kelimeler = metin.split(/\s+/);
  const satirlar: string[] = [];
  let aktif = '';

  for (const kelime of kelimeler) {
    const deneme = aktif ? `${aktif} ${kelime}` : kelime;
    if (ctx.measureText(deneme).width <= maxWidth) {
      aktif = deneme;
    } else {
      if (aktif) satirlar.push(aktif);
      aktif = kelime;
    }
  }
  if (aktif) satirlar.push(aktif);
  return satirlar;
}

async function svgGorselYukle(svgMetni: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMetni], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function pdfOlusturVeIndir({
  kartlar,
  stil,
  sayfaAltBilgi,
  ornekGoster,
  dosyaAdi,
  onIlerleme,
}: PdfDisaAktarSecenekleri) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // 150 DPI A4 canvas (1240 x 1754)
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tarayıcı tuval bağlamı oluşturulamadı.');
  }

  const toplamSayfa = Math.max(1, Math.ceil(kartlar.length / 6));
  const disBosluk = 56;
  const araBosluk = 26;
  const kartW = (W - disBosluk * 2 - araBosluk) / 2;
  const altAlanH = 44;
  const kartH = (H - disBosluk * 2 - araBosluk * 2 - altAlanH) / 3;

  for (let s = 0; s < toplamSayfa; s++) {
    const sayfaKartlari = kartlar.slice(s * 6, s * 6 + 6);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < sayfaKartlari.length; i++) {
      const kart = sayfaKartlari[i];
      const tema = KART_RENK_TEMALARI[kart.renk];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = disBosluk + col * (kartW + araBosluk);
      const y = disBosluk + row * (kartH + araBosluk);

      // Dış kart gövdesi
      ctx.save();
      yuvarlakDikdortgen(ctx, x, y, kartW, kartH, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = tema.border;
      ctx.stroke();
      ctx.restore();

      const uzunBaslik = kart.deyim.length > 32;
      const baslikFontBoyut = uzunBaslik ? 21 : 25;
      const baslikSatirAraligi = uzunBaslik ? 24 : 28;

      // Üst başlık veya numara rozeti
      if (stil === 'numarali') {
        yuvarlakDikdortgen(ctx, x + 22, y + 20, 62, 34, 10);
        ctx.fillStyle = tema.badgeBg;
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(kart.id), x + 53, y + 37);

        ctx.fillStyle = tema.title;
        ctx.font = `800 ${baslikFontBoyut}px sans-serif`;
        ctx.textAlign = 'left';
        const baslikSatir = satirSar(ctx, kart.deyim, kartW - 120).slice(0, 2);
        baslikSatir.forEach((satir, idx) => {
          ctx.fillText(satir, x + 98, y + 36 + idx * baslikSatirAraligi);
        });
      } else {
        ctx.fillStyle = tema.title;
        ctx.font = `800 ${baslikFontBoyut + 1}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const baslikSatir = satirSar(ctx, kart.deyim, kartW - 48).slice(0, 2);
        baslikSatir.forEach((satir, idx) => {
          ctx.fillText(satir, x + kartW / 2, y + 36 + idx * baslikSatirAraligi);
        });
      }

      // Orta illüstrasyon alanı
      const svgMetni = sahneSvgMetniGetir(
        kart.sahne,
        kart.karakter,
        kart.deyim,
        kart.anlam
      );
      const img = await svgGorselYukle(svgMetni);
      const gorselW = kartW - 150;
      const gorselH = kartH - 224;
      const gx = x + (kartW - gorselW) / 2;
      const gy = y + 88;
      ctx.drawImage(img, gx, gy, gorselW, gorselH);

      // Alt anlam kutusu
      const footerH = ornekGoster && kart.ornek ? 116 : 92;
      const fy = y + kartH - footerH - 18;
      yuvarlakDikdortgen(ctx, x + 18, fy, kartW - 36, footerH, 16);
      ctx.fillStyle = tema.footerBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = tema.footerBorder;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const anlamSatirlari = satirSar(ctx, kart.anlam, kartW - 70).slice(0, 3);
      anlamSatirlari.forEach((satir, idx) => {
        ctx.fillText(satir, x + kartW / 2, fy + 16 + idx * 23);
      });

      if (ornekGoster && kart.ornek) {
        ctx.fillStyle = '#475569';
        ctx.font = 'italic 15px sans-serif';
        const ornekSatir = satirSar(ctx, `"${kart.ornek}"`, kartW - 70).slice(0, 1);
        if (ornekSatir[0]) {
          ctx.fillText(ornekSatir[0], x + kartW / 2, fy + 86);
        }
      }
    }

    // Sayfa alt bilgisi
    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(sayfaAltBilgi || 'Türkçe Kart Etkinlik Seti', disBosluk, H - 30);

    ctx.textAlign = 'right';
    ctx.fillText(`Sayfa ${s + 1} / ${toplamSayfa}`, W - disBosluk, H - 30);

    if (s > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

    if (onIlerleme) {
      onIlerleme(s + 1, toplamSayfa);
    }

    await new Promise((r) => setTimeout(r, 10));
  }

  pdf.save(dosyaAdi);
}
