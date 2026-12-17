import { SahneTipi } from './deyim-tipleri';

export interface SvgEleman {
  tag: 'rect' | 'circle' | 'ellipse' | 'path' | 'line' | 'polygon' | 'text';
  attrs: Record<string, string | number>;
  text?: string;
}

type IfadeTipi =
  | 'mutlu'
  | 'ofke'
  | 'korku'
  | 'uzgun'
  | 'saskin'
  | 'dikkat'
  | 'mahcup'
  | 'kibir';

interface KarakterSecenekleri {
  ifade: IfadeTipi;
  xKayma?: number;
  yKayma?: number;
  olcek?: number;
  etekZil?: boolean;
  etekAtes?: boolean;
  burunBuyuk?: boolean;
  burunBuhar?: boolean;
  agizKulak?: boolean;
  agizBakla?: boolean;
  agizKapali?: boolean;
  agizBal?: boolean;
  agizSu?: boolean;
  kulakBuyuk?: boolean;
  kupe?: boolean;
  kulakTikali?: boolean;
  kafaKazan?: boolean;
  gozyasi?: boolean;
  gozKizarik?: boolean;
  gozBoyali?: boolean;
  terDamla?: boolean;
  kolSivama?: boolean;
  gogusKabarik?: boolean;
  tac?: boolean;
  atesNefes?: boolean;
  gizle?: boolean;
}

function elEkle(
  liste: SvgEleman[],
  tag: SvgEleman['tag'],
  attrs: Record<string, string | number>,
  text?: string
) {
  liste.push(text !== undefined ? { tag, attrs, text } : { tag, attrs });
}

function kalpCiz(
  cx: number,
  cy: number,
  boy: number,
  fill: string,
  kirik = false,
  tas = false
): SvgEleman[] {
  const s = boy / 24;
  const d = `M ${cx} ${cy + 10 * s} C ${cx - 18 * s} ${cy - 2 * s}, ${cx - 18 * s} ${cy - 18 * s}, ${cx} ${cy - 8 * s} C ${cx + 18 * s} ${cy - 18 * s}, ${cx + 18 * s} ${cy - 2 * s}, ${cx} ${cy + 10 * s} Z`;
  const parcalar: SvgEleman[] = [
    {
      tag: 'path',
      attrs: {
        d,
        fill: tas ? '#94A3B8' : fill,
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      },
    },
  ];
  if (kirik) {
    parcalar.push({
      tag: 'path',
      attrs: {
        d: `M ${cx} ${cy - 8 * s} L ${cx - 4 * s} ${cy - 2 * s} L ${cx + 4 * s} ${cy + 2 * s} L ${cx - 1 * s} ${cy + 9 * s}`,
        fill: 'none',
        stroke: '#FFFFFF',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
    });
  }
  if (tas) {
    parcalar.push(
      {
        tag: 'path',
        attrs: {
          d: `M ${cx - 6 * s} ${cy - 4 * s} L ${cx - 2 * s} ${cy} L ${cx - 5 * s} ${cy + 4 * s}`,
          fill: 'none',
          stroke: '#475569',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
        },
      },
      {
        tag: 'circle',
        attrs: { cx: cx + 5 * s, cy: cy - 3 * s, r: 1.6, fill: '#64748B' },
      }
    );
  }
  return parcalar;
}

function zilCiz(cx: number, cy: number, olcek = 1, egim = 0): SvgEleman[] {
  const s = olcek;
  const dx = egim * 3;
  return [
    {
      tag: 'path',
      attrs: {
        d: `M ${cx - 8 * s + dx} ${cy + 6 * s} C ${cx - 8 * s} ${cy - 8 * s}, ${cx + 8 * s} ${cy - 8 * s}, ${cx + 8 * s + dx} ${cy + 6 * s} L ${cx + 11 * s + dx} ${cy + 10 * s} L ${cx - 11 * s + dx} ${cy + 10 * s} Z`,
        fill: '#FACC15',
        stroke: '#0F172A',
        'stroke-width': 1.8,
        'stroke-linejoin': 'round',
      },
    },
    {
      tag: 'circle',
      attrs: {
        cx: cx + dx,
        cy: cy + 12 * s,
        r: 2.5 * s,
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 1.4,
      },
    },
  ];
}

function yildizCiz(cx: number, cy: number, r = 10, fill = '#FACC15'): SvgEleman {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
  }
  return {
    tag: 'polygon',
    attrs: {
      points: pts.join(' '),
      fill,
      stroke: '#CA8A04',
      'stroke-width': 1.3,
      'stroke-linejoin': 'round',
    },
  };
}

function karakterCiz(
  karakter: 'kiz' | 'erkek' | 'nesne',
  sec: KarakterSecenekleri
): SvgEleman[] {
  if (karakter === 'nesne' || sec.gizle) return [];

  const cx = 110 + (sec.xKayma ?? 0);
  const cy = 80 + (sec.yKayma ?? 0);
  const s = sec.olcek ?? 1;
  const ifade = sec.ifade;

  const sacRengi = karakter === 'kiz' ? '#451A03' : '#1E293B';
  const ustRengi =
    karakter === 'kiz'
      ? ifade === 'mutlu'
        ? '#FB7185'
        : ifade === 'ofke'
          ? '#E11D48'
          : '#EC4899'
      : ifade === 'ofke'
        ? '#EF4444'
        : ifade === 'mutlu'
          ? '#2563EB'
          : '#3B82F6';

  const elemanlar: SvgEleman[] = [];
  const x = (dx: number) => Number((cx + dx * s).toFixed(1));
  const y = (dy: number) => Number((cy + dy * s).toFixed(1));
  const r = (val: number) => Number((val * s).toFixed(1));

  // Arka saç (kız)
  if (karakter === 'kiz') {
    elEkle(elemanlar, 'ellipse', {
      cx: x(0),
      cy: y(-4),
      rx: r(32),
      ry: r(34),
      fill: sacRengi,
    });
  }

  // Etek (etekli sahneler için)
  if (sec.etekZil || sec.etekAtes) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-22)} ${y(42)} L ${x(22)} ${y(42)} L ${x(40)} ${y(68)} Q ${x(0)} ${y(73)} ${x(-40)} ${y(68)} Z`,
      fill: sec.etekAtes ? '#FB7185' : '#A855F7',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    });
  }

  // Gövde
  const govdeGenislik = sec.gogusKabarik ? 37 : 32;
  elEkle(elemanlar, 'path', {
    d: `M ${x(-govdeGenislik)} ${y(68)} C ${x(-govdeGenislik)} ${y(38)} ${x(govdeGenislik)} ${y(38)} ${x(govdeGenislik)} ${y(68)} Z`,
    fill: ustRengi,
    stroke: '#0F172A',
    'stroke-width': 2.3,
  });

  // Kolları sıvama
  if (sec.kolSivama) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-28)} ${y(50)} L ${x(-44)} ${y(40)} L ${x(-38)} ${y(60)}`,
      fill: '#FDE6C4',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(28)} ${y(50)} L ${x(44)} ${y(40)} L ${x(38)} ${y(60)}`,
      fill: '#FDE6C4',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    });
    elEkle(elemanlar, 'rect', {
      x: x(-38),
      y: y(42),
      width: r(11),
      height: r(7),
      rx: 2,
      fill: '#FFFFFF',
      stroke: '#0F172A',
      'stroke-width': 1.5,
    });
    elEkle(elemanlar, 'rect', {
      x: x(27),
      y: y(42),
      width: r(11),
      height: r(7),
      rx: 2,
      fill: '#FFFFFF',
      stroke: '#0F172A',
      'stroke-width': 1.5,
    });
  }

  // Yaka
  elEkle(elemanlar, 'path', {
    d: `M ${x(-13)} ${y(40)} L ${x(0)} ${y(50)} L ${x(13)} ${y(40)}`,
    fill: '#FFFFFF',
    stroke: '#0F172A',
    'stroke-width': 1.8,
  });

  // Göğüs kabarması madalyonu
  if (sec.gogusKabarik) {
    elemanlar.push(yildizCiz(x(14), y(55), r(7.5), '#FACC15'));
  }

  // Kulaklar
  const kulakR = sec.kulakBuyuk ? r(9.5) : r(5.5);
  elEkle(elemanlar, 'circle', {
    cx: x(-26),
    cy: y(0),
    r: kulakR,
    fill: '#FBD3A4',
    stroke: '#0F172A',
    'stroke-width': 2,
  });
  elEkle(elemanlar, 'circle', {
    cx: x(26),
    cy: y(0),
    r: kulakR,
    fill: '#FBD3A4',
    stroke: '#0F172A',
    'stroke-width': 2,
  });

  // Kulağa küpe
  if (sec.kupe) {
    elEkle(elemanlar, 'circle', {
      cx: x(28),
      cy: y(10),
      r: r(5.5),
      fill: 'none',
      stroke: '#EAB308',
      'stroke-width': 2.8,
    });
    elEkle(elemanlar, 'circle', {
      cx: x(28),
      cy: y(15),
      r: r(2.5),
      fill: '#FACC15',
      stroke: '#CA8A04',
      'stroke-width': 1,
    });
  }

  // Kafa
  const tenRengi = ifade === 'mahcup' ? '#FECDD3' : '#FDE6C4';
  elEkle(elemanlar, 'circle', {
    cx: x(0),
    cy: y(0),
    r: r(26),
    fill: tenRengi,
    stroke: '#0F172A',
    'stroke-width': 2.3,
  });

  // Ön saç
  if (karakter === 'kiz') {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-26)} ${y(-6)} C ${x(-24)} ${y(-30)} ${x(24)} ${y(-30)} ${x(26)} ${y(-6)} C ${x(18)} ${y(-18)} ${x(8)} ${y(-16)} ${x(0)} ${y(-20)} C ${x(-8)} ${y(-16)} ${x(-18)} ${y(-18)} ${x(-26)} ${y(-6)} Z`,
      fill: sacRengi,
    });
    elEkle(elemanlar, 'circle', { cx: x(-28), cy: y(-18), r: r(5.5), fill: '#F43F5E' });
  } else {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-26)} ${y(-7)} C ${x(-26)} ${y(-32)} ${x(26)} ${y(-32)} ${x(26)} ${y(-7)} C ${x(18)} ${y(-20)} ${x(6)} ${y(-22)} ${x(0)} ${y(-18)} C ${x(-10)} ${y(-24)} ${x(-20)} ${y(-20)} ${x(-26)} ${y(-7)} Z`,
      fill: sacRengi,
    });
  }

  // Baş tacı
  if (sec.tac) {
    elEkle(elemanlar, 'polygon', {
      points: `${x(-14)},${y(-25)} ${x(-16)},${y(-39)} ${x(-6)},${y(-31)} ${x(0)},${y(-42)} ${x(6)},${y(-31)} ${x(16)},${y(-39)} ${x(14)},${y(-25)}`,
      fill: '#FACC15',
      stroke: '#CA8A04',
      'stroke-width': 1.8,
      'stroke-linejoin': 'round',
    });
  }

  // Yanaklar
  if (ifade === 'mutlu' || ifade === 'mahcup') {
    const yanakRenk = ifade === 'mahcup' ? '#FB7185' : '#FDA4AF';
    elEkle(elemanlar, 'ellipse', {
      cx: x(-16),
      cy: y(6),
      rx: r(ifade === 'mahcup' ? 6.5 : 4.5),
      ry: r(ifade === 'mahcup' ? 3.5 : 2.5),
      fill: yanakRenk,
    });
    elEkle(elemanlar, 'ellipse', {
      cx: x(16),
      cy: y(6),
      rx: r(ifade === 'mahcup' ? 6.5 : 4.5),
      ry: r(ifade === 'mahcup' ? 3.5 : 2.5),
      fill: yanakRenk,
    });
  }

  // Gözler
  if (sec.gozBoyali) {
    elEkle(elemanlar, 'rect', {
      x: x(-20),
      y: y(-7),
      width: r(40),
      height: r(11),
      rx: 5,
      fill: '#F472B6',
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
  } else if (ifade === 'saskin' || ifade === 'korku' || ifade === 'dikkat') {
    elEkle(elemanlar, 'circle', {
      cx: x(-10),
      cy: y(-2),
      r: r(4.5),
      fill: sec.gozKizarik ? '#FEE2E2' : '#FFFFFF',
      stroke: sec.gozKizarik ? '#DC2626' : '#0F172A',
      'stroke-width': 1.5,
    });
    elEkle(elemanlar, 'circle', {
      cx: x(10),
      cy: y(-2),
      r: r(4.5),
      fill: sec.gozKizarik ? '#FEE2E2' : '#FFFFFF',
      stroke: sec.gozKizarik ? '#DC2626' : '#0F172A',
      'stroke-width': 1.5,
    });
    elEkle(elemanlar, 'circle', { cx: x(-10), cy: y(-2), r: r(1.9), fill: '#0F172A' });
    elEkle(elemanlar, 'circle', { cx: x(10), cy: y(-2), r: r(1.9), fill: '#0F172A' });
  } else if (ifade === 'kibir') {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-14)} ${y(-2)} Q ${x(-10)} ${y(-6)} ${x(-6)} ${y(-2)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(6)} ${y(-2)} Q ${x(10)} ${y(-6)} ${x(14)} ${y(-2)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    });
  } else {
    elEkle(elemanlar, 'circle', { cx: x(-10), cy: y(-2), r: r(3), fill: '#0F172A' });
    elEkle(elemanlar, 'circle', { cx: x(10), cy: y(-2), r: r(3), fill: '#0F172A' });
  }

  // Gözyaşı
  if (sec.gozyasi) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-12)} ${y(3)} C ${x(-15)} ${y(9)} ${x(-10)} ${y(13)} ${x(-9)} ${y(8)} Z`,
      fill: '#38BDF8',
      stroke: '#0284C7',
      'stroke-width': 1,
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(12)} ${y(3)} C ${x(15)} ${y(9)} ${x(10)} ${y(13)} ${x(9)} ${y(8)} Z`,
      fill: '#38BDF8',
      stroke: '#0284C7',
      'stroke-width': 1,
    });
  }

  // Kaşlar
  if (ifade === 'ofke') {
    elEkle(elemanlar, 'line', {
      x1: x(-17),
      y1: y(-11),
      x2: x(-5),
      y2: y(-7),
      stroke: '#0F172A',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'line', {
      x1: x(17),
      y1: y(-11),
      x2: x(5),
      y2: y(-7),
      stroke: '#0F172A',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
    });
  } else if (ifade === 'uzgun' || ifade === 'mahcup') {
    elEkle(elemanlar, 'line', {
      x1: x(-17),
      y1: y(-8),
      x2: x(-6),
      y2: y(-11),
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'line', {
      x1: x(17),
      y1: y(-8),
      x2: x(6),
      y2: y(-11),
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
  } else {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-16)} ${y(-10)} Q ${x(-10)} ${y(-13)} ${x(-5)} ${y(-10)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(5)} ${y(-10)} Q ${x(10)} ${y(-13)} ${x(16)} ${y(-10)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
  }

  // Burun
  if (sec.burunBuyuk) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(0)} ${y(0)} Q ${x(22)} ${y(-10)} ${x(28)} ${y(-15)} Q ${x(22)} ${y(4)} ${x(0)} ${y(6)} Z`,
      fill: '#FDBA74',
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linejoin': 'round',
    });
  } else if (sec.burunBuhar) {
    elEkle(elemanlar, 'circle', { cx: x(-2.5), cy: y(3), r: r(1.8), fill: '#B91C1C' });
    elEkle(elemanlar, 'circle', { cx: x(2.5), cy: y(3), r: r(1.8), fill: '#B91C1C' });
    elEkle(elemanlar, 'path', {
      d: `M ${x(-4)} ${y(4)} Q ${x(-22)} ${y(10)} ${x(-28)} ${y(22)}`,
      fill: 'none',
      stroke: '#EF4444',
      'stroke-width': 3,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(4)} ${y(4)} Q ${x(22)} ${y(10)} ${x(28)} ${y(22)}`,
      fill: 'none',
      stroke: '#EF4444',
      'stroke-width': 3,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'circle', { cx: x(-31), cy: y(24), r: r(5), fill: '#FCA5A5', stroke: '#DC2626', 'stroke-width': 1.5 });
    elEkle(elemanlar, 'circle', { cx: x(31), cy: y(24), r: r(5), fill: '#FCA5A5', stroke: '#DC2626', 'stroke-width': 1.5 });
  }

  // Ağız
  if (sec.agizKulak) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-21)} ${y(6)} Q ${x(0)} ${y(25)} ${x(21)} ${y(6)} Z`,
      fill: '#FFFFFF',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    });
  } else if (sec.agizKapali) {
    elEkle(elemanlar, 'line', {
      x1: x(-10),
      y1: y(12),
      x2: x(10),
      y2: y(12),
      stroke: '#0F172A',
      'stroke-width': 2.4,
      'stroke-linecap': 'round',
    });
    elEkle(elemanlar, 'line', {
      x1: x(-6),
      y1: y(9),
      x2: x(-6),
      y2: y(15),
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
    elEkle(elemanlar, 'line', {
      x1: x(0),
      y1: y(9),
      x2: x(0),
      y2: y(15),
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
    elEkle(elemanlar, 'line', {
      x1: x(6),
      y1: y(9),
      x2: x(6),
      y2: y(15),
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
  } else if (sec.agizBakla || sec.atesNefes) {
    elEkle(elemanlar, 'ellipse', {
      cx: x(0),
      cy: y(13),
      rx: r(8),
      ry: r(6.5),
      fill: '#7F1D1D',
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
  } else if (ifade === 'mutlu') {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-10)} ${y(9)} Q ${x(0)} ${y(19)} ${x(10)} ${y(9)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2.3,
      'stroke-linecap': 'round',
    });
  } else if (ifade === 'ofke') {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-9)} ${y(14)} Q ${x(0)} ${y(7)} ${x(9)} ${y(14)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2.3,
      'stroke-linecap': 'round',
    });
  } else if (ifade === 'korku' || ifade === 'saskin') {
    elEkle(elemanlar, 'ellipse', {
      cx: x(0),
      cy: y(12),
      rx: r(4.8),
      ry: r(5.8),
      fill: '#991B1B',
      stroke: '#0F172A',
      'stroke-width': 1.8,
    });
  } else if (ifade === 'uzgun') {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-8)} ${y(13)} Q ${x(0)} ${y(8)} ${x(8)} ${y(13)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    });
  } else {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-7)} ${y(11)} Q ${x(0)} ${y(14)} ${x(7)} ${y(11)}`,
      fill: 'none',
      stroke: '#0F172A',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    });
  }

  // Ağzının suyu akması
  if (sec.agizSu) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(7)} ${y(15)} C ${x(11)} ${y(22)} ${x(6)} ${y(26)} ${x(5)} ${y(20)} Z`,
      fill: '#38BDF8',
      stroke: '#0284C7',
      'stroke-width': 1.2,
    });
  }

  // Ağızdan bal damlaması
  if (sec.agizBal) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-5)} ${y(14)} C ${x(-8)} ${y(23)} ${x(-2)} ${y(26)} ${x(-2)} ${y(18)} Z`,
      fill: '#F59E0B',
      stroke: '#B45309',
      'stroke-width': 1.2,
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(5)} ${y(13)} C ${x(8)} ${y(21)} ${x(12)} ${y(23)} ${x(9)} ${y(16)} Z`,
      fill: '#FACC15',
      stroke: '#CA8A04',
      'stroke-width': 1.1,
    });
  }

  // Etek zilleri
  if (sec.etekZil) {
    elemanlar.push(...zilCiz(x(-34), y(66), 0.72, -1));
    elemanlar.push(...zilCiz(x(0), y(69), 0.75, 0));
    elemanlar.push(...zilCiz(x(34), y(66), 0.72, 1));
  }

  // Etek ateşleri
  if (sec.etekAtes) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(-42)} ${y(68)} Q ${x(-36)} ${y(48)} ${x(-28)} ${y(62)} Q ${x(-22)} ${y(44)} ${x(-16)} ${y(68)} Z`,
      fill: '#F97316',
      stroke: '#DC2626',
      'stroke-width': 1.5,
    });
    elEkle(elemanlar, 'path', {
      d: `M ${x(16)} ${y(68)} Q ${x(22)} ${y(44)} ${x(28)} ${y(62)} Q ${x(36)} ${y(48)} ${x(42)} ${y(68)} Z`,
      fill: '#FACC15',
      stroke: '#EA580C',
      'stroke-width': 1.5,
    });
  }

  // Ter damlası
  if (sec.terDamla) {
    elEkle(elemanlar, 'path', {
      d: `M ${x(24)} ${y(-16)} C ${x(29)} ${y(-9)} ${x(24)} ${y(-4)} ${x(21)} ${y(-10)} Z`,
      fill: '#38BDF8',
      stroke: '#0284C7',
      'stroke-width': 1.2,
    });
  }

  // Kulak tıkalı eller
  if (sec.kulakTikali) {
    elEkle(elemanlar, 'circle', {
      cx: x(-29),
      cy: y(2),
      r: r(6.5),
      fill: '#FDE6C4',
      stroke: '#0F172A',
      'stroke-width': 2,
    });
    elEkle(elemanlar, 'circle', {
      cx: x(29),
      cy: y(2),
      r: r(6.5),
      fill: '#FDE6C4',
      stroke: '#0F172A',
      'stroke-width': 2,
    });
  }

  // Kafasında kazan
  if (sec.kafaKazan) {
    elEkle(elemanlar, 'ellipse', {
      cx: x(0),
      cy: y(-33),
      rx: r(28),
      ry: r(16),
      fill: '#64748B',
      stroke: '#0F172A',
      'stroke-width': 2.2,
    });
    elEkle(elemanlar, 'rect', {
      x: x(-28),
      y: y(-38),
      width: r(56),
      height: r(9),
      rx: 4,
      fill: '#94A3B8',
      stroke: '#0F172A',
      'stroke-width': 2,
    });
  }

  return elemanlar;
}

type OzelTema =
  | 'etek_zil'
  | 'etek_ates'
  | 'burun_buhar'
  | 'burun_buyuk'
  | 'agiz_kulak'
  | 'agiz_bakla'
  | 'agiz_bicak_sus'
  | 'agiz_bal'
  | 'agiz_su_yemek'
  | 'agiz_acik_saskin'
  | 'kulak_kupe'
  | 'kulak_dinleme'
  | 'kulak_tikali'
  | 'sut_kedi'
  | 'tilki_uyku'
  | 'aslan_cesur'
  | 'pabuc_dam'
  | 'iki_ayak_pabuc'
  | 'cizme_sinir'
  | 'kosan_ayakkabi'
  | 'balik_kavak'
  | 'sudan_balik'
  | 'kurek_tekne'
  | 'iki_kus_tas'
  | 'pire_deve'
  | 'devede_kulak'
  | 'okuz_buzagi'
  | 'kazan_kafa'
  | 'pusula_karisik'
  | 'karin_zil'
  | 'kalp_kirik'
  | 'kalp_tas'
  | 'kalp_cicek'
  | 'ates_puskurme'
  | 'kuplere_binmek'
  | 'ates_pahasi'
  | 'bardak_damla'
  | 'asmis_su_tuz'
  | 'yagmur_dolu'
  | 'kar_dag'
  | 'buz_erime'
  | 'igne_kalabalik'
  | 'igne_kuyu'
  | 'pamuk_iplik'
  | 'elek_ince'
  | 'balta_tas'
  | 'orman_agac'
  | 'cam_devirmek'
  | 'cuval_incir'
  | 'mum_arama'
  | 'kumbara_birikim'
  | 'para_sacmak'
  | 'terazi_olcu'
  | 'yorgan_ayak'
  | 'koltuk_tembel'
  | 'el_ustunde'
  | 'tac_bas'
  | 'el_yardim'
  | 'kitap_okuma'
  | 'murekkep_kalem'
  | 'goz_dusme'
  | 'goz_dort_acik'
  | 'goz_boyama'
  | 'pencere_bekle'
  | 'saat_zaman'
  | 'gece_gunduz'
  | 'kopru_dostluk'
  | 'kopru_kirik'
  | 'korku_hayalet'
  | 'zirve_bayrak'
  | 'ok_yay'
  | 'ip_yurumek'
  | 'kupa_basari'
  | 'ip_gogus'
  | 'bicak_sirti'
  | 'civi_cark'
  | 'kus_yuva'
  | 'maymun_istah'
  | 'zurafa_kar'
  | 'dag_fare'
  | 'kol_sivama'
  | 'dev_aynasi'
  | 'gul_yuz'
  | 'yuz_kizarma'
  | 'goz_dolu'
  | 'gogus_kabarma';

function metindeVar(metin: string, kelimeler: string[]): boolean {
  return kelimeler.some((k) => metin.includes(k));
}

function deyimTemasiBul(deyim?: string, anlam?: string): OzelTema | null {
  if (!deyim) return null;
  const d = deyim.toLocaleLowerCase('tr');
  const a = (anlam ?? '').toLocaleLowerCase('tr');

  // En belirgin hayvan, nesne ve literal deyim sahneleri
  if (metindeVar(d, ['etekleri zil', 'zil takıp'])) return 'etek_zil';
  if (metindeVar(d, ['etekleri tutuş'])) return 'etek_ates';
  if (metindeVar(d, ['süt dökmüş kedi'])) return 'sut_kedi';
  if (metindeVar(d, ['tilki uykusu'])) return 'tilki_uyku';
  if (metindeVar(d, ['aslan kesil'])) return 'aslan_cesur';
  if (metindeVar(d, ['balık kavağa'])) return 'balik_kavak';
  if (metindeVar(d, ['sudan çıkmış balık'])) return 'sudan_balik';
  if (metindeVar(d, ['iki kuş', 'tek taşla'])) return 'iki_kus_tas';
  if (metindeVar(d, ['pireyi deve'])) return 'pire_deve';
  if (metindeVar(d, ['devede kulak'])) return 'devede_kulak';
  if (metindeVar(d, ['öküz altında'])) return 'okuz_buzagi';
  if (metindeVar(d, ['dağ fare'])) return 'dag_fare';
  if (metindeVar(d, ['maymun iştah'])) return 'maymun_istah';
  if (metindeVar(d, ['zürafa'])) return 'zurafa_kar';
  if (metindeVar(d, ['saksağan', 'yuva kur', 'kumrusu', 'kuş uçurt'])) return 'kus_yuva';

  // Pabuç / ayak / çizme / yorgan
  if (metindeVar(d, ['pabucu dama'])) return 'pabuc_dam';
  if (metindeVar(d, ['iki ayağı bir pabuc'])) return 'iki_ayak_pabuc';
  if (metindeVar(d, ['çizmeyi aş'])) return 'cizme_sinir';
  if (metindeVar(d, ['tabanları yağla', 'dört nala', 'pabucunu ters'])) return 'kosan_ayakkabi';
  if (metindeVar(d, ['yorganına göre'])) return 'yorgan_ayak';

  // Mutfak, yiyecek, su, kap
  if (metindeVar(d, ['bardağı taşıran', 'sabrı taş', 'sabır taşı'])) return 'bardak_damla';
  if (metindeVar(d, ['pişmiş aşa', 'çorbada tuzu', 'tuz biber'])) return 'asmis_su_tuz';
  if (metindeVar(d, ['yağmurdan kaçarken doluya'])) return 'yagmur_dolu';
  if (metindeVar(d, ['dağlarına kar', 'zemheri'])) return 'kar_dag';
  if (metindeVar(d, ['buzları erit', 'buzları kır', 'buz gibi'])) return 'buz_erime';
  if (metindeVar(d, ['bir çuval incir', 'çuvala sığ'])) return 'cuval_incir';

  // Aletler & nesneler
  if (metindeVar(d, ['iğne atsan'])) return 'igne_kalabalik';
  if (metindeVar(d, ['iğneyle kuyu'])) return 'igne_kuyu';
  if (metindeVar(d, ['pamuk ipliği'])) return 'pamuk_iplik';
  if (metindeVar(d, ['ince eleyip', 'ununu eleyip', 'kılı kırk'])) return 'elek_ince';
  if (metindeVar(d, ['baltayı taşa', 'baltaya sap'])) return 'balta_tas';
  if (metindeVar(d, ['balta girmemiş', 'daldan dala', 'orman'])) return 'orman_agac';
  if (metindeVar(d, ['çam devir'])) return 'cam_devirmek';
  if (metindeVar(d, ['mumla ara'])) return 'mum_arama';
  if (metindeVar(d, ['bıçak sırtında'])) return 'bicak_sirti';
  if (metindeVar(d, ['çivi çiviyi', 'çarkına çomak'])) return 'civi_cark';
  if (metindeVar(d, ['ok yaydan'])) return 'ok_yay';
  if (metindeVar(d, ['ipte yürü'])) return 'ip_yurumek';
  if (metindeVar(d, ['ipi göğüs'])) return 'ip_gogus';
  if (metindeVar(d, ['dev aynası'])) return 'dev_aynasi';
  if (metindeVar(d, ['küplere bin'])) return 'kuplere_binmek';
  if (metindeVar(d, ['ateş pahası'])) return 'ates_pahasi';
  if (metindeVar(d, ['kürek çek', 'yelkenleri suya', 'demir al', 'saman altından su', 'suyu bulandır'])) return 'kurek_tekne';
  if (metindeVar(d, ['pusulayı şaş', 'kafası karış', 'zihni bulan'])) return 'pusula_karisik';
  if (metindeVar(d, ['mürekkep yala'])) return 'murekkep_kalem';
  if (metindeVar(d, ['geceyi gündüz', 'gecesi gündüzü'])) return 'gece_gunduz';
  if (metindeVar(d, ['köprüleri at'])) return 'kopru_kirik';

  // Vücut & yüz odaklı deyimler
  if (metindeVar(d, ['burnundan sol', 'öfkesi burnunda', 'canı burnuna'])) return 'burun_buhar';
  if (metindeVar(d, ['burnu büyü', 'burnu havada', 'burun kıvır', 'burnunun dikine'])) return 'burun_buyuk';
  if (metindeVar(d, ['ağzı kulak'])) return 'agiz_kulak';
  if (metindeVar(d, ['bakla', 'ağzından kaçır', 'boş boğaz', 'çenesi düş'])) return 'agiz_bakla';
  if (metindeVar(d, ['bıçak açma', 'ağzı sıkı', 'dili tutul', 'dilini yut', 'dilini tut', 'ağzı dili bağ', 'ses seda çık', 'ağzı var dili yok', 'sözü ağzına'])) return 'agiz_bicak_sus';
  if (metindeVar(d, ['ağzından bal', 'baldan tatlı', 'parmak bal', 'sözü balla'])) return 'agiz_bal';
  if (metindeVar(d, ['ağzının suyu', 'canı çek', 'kuş sütü', 'tadı damağında', 'ekmeğine yağ', 'pehr'])) return 'agiz_su_yemek';
  if (metindeVar(d, ['ağzı açık', 'küçük dilini yut', 'parmağı ağzında', 'gözleri fal taşı'])) return 'agiz_acik_saskin';
  if (metindeVar(d, ['kulağına küpe'])) return 'kulak_kupe';
  if (metindeVar(d, ['kulak kesil', 'kulak kabart', 'kulak ver', 'can kulağı', 'kulağı delik', 'kulağına çalın', 'kulağına fısıl', 'kulak dolgun'])) return 'kulak_dinleme';
  if (metindeVar(d, ['kulak asma', 'kulak tıka'])) return 'kulak_tikali';
  if (metindeVar(d, ['karnı zil'])) return 'karin_zil';
  if (metindeVar(d, ['kafası kazan', 'başı şiş', 'kafayı tak', 'saç baş yol'])) return 'kazan_kafa';
  if (metindeVar(d, ['göz boya', 'gözünü boya'])) return 'goz_boyama';
  if (metindeVar(d, ['gözünden düş', 'gözden düş', 'defterden sil', 'yüz çevir'])) return 'goz_dusme';
  if (metindeVar(d, ['gözünü dört aç', 'gözü açık', 'göz at', 'göz gezdir', 'göz kırp', 'gözü tut'])) return 'goz_dort_acik';
  if (metindeVar(d, ['gözleri dol', 'içi kan ağla', 'burnu sızla', 'yüreği burkul', 'bağrı yanık'])) return 'goz_dolu';
  if (metindeVar(d, ['yüzü kızar', 'yer yarılsa', 'yüzüne bakacak'])) return 'yuz_kizarma';
  if (metindeVar(d, ['yüzünde güller', 'gül gibi', 'güleryüz', 'üstüne gül'])) return 'gul_yuz';
  if (metindeVar(d, ['göğsü kabar', 'yüreği kabar'])) return 'gogus_kabarma';
  if (metindeVar(d, ['kolları sıva', 'paçaları sıva', 'elinden iş gel'])) return 'kol_sivama';

  // Kalp, el, kitap, para, zaman, ateş
  if (metindeVar(d, ['taş kalp', 'yüreği katı'])) return 'kalp_tas';
  if (metindeVar(d, ['kalp kır', 'kalbi kır', 'ipler kop', 'ipi kopar', 'kalp kırma'])) return 'kalp_kirik';
  if (metindeVar(d, ['gönül al', 'kalpten kalbe', 'altın kalp', 'can ciğer', 'tek yürek'])) return 'kalp_cicek';
  if (metindeVar(d, ['ateş püskür', 'köpür', 'zehir zemberek', 'gözleri ateş'])) return 'ates_puskurme';
  if (metindeVar(d, ['baş tacı', 'başına tac'])) return 'tac_bas';
  if (metindeVar(d, ['el üstünde', 'kol kanat', 'kanatları altın'])) return 'el_ustunde';
  if (metindeVar(d, ['el uzat', 'el ele', 'elinden tut', 'omuz ver', 'omuz omuza', 'el birliği', 'hızır gibi'])) return 'el_yardim';
  if (metindeVar(d, ['dişinden tırnağından', 'kumbara', 'sıfırı tüket', 'kendi yağıyla'])) return 'kumbara_birikim';
  if (metindeVar(d, ['har vurup', 'cebi delik', 'paraya kıy'])) return 'para_sacmak';
  if (metindeVar(d, ['ölçüp biç', 'hesabını', 'kardeş payı', 'üç aşağı beş yukarı'])) return 'terazi_olcu';
  if (metindeVar(d, ['kitap', 'okumak', 'eski defter', 'sular seller', 'zihin aç'])) return 'kitap_okuma';
  if (metindeVar(d, ['yolunu gözle', 'dört gözle', 'pencere', 'kabuğuna çekil', 'dört duvar'])) return 'pencere_bekle';
  if (metindeVar(d, ['zaman', 'vakit', 'saat gibi', 'ağırdan al', 'elini kulağ'])) return 'saat_zaman';
  if (metindeVar(d, ['yan gelip', 'ense yap', 'sinek avla', 'keyfine diyecek'])) return 'koltuk_tembel';
  if (metindeVar(d, ['ödü patla', 'tüyleri diken', 'kanı don', 'yüreği ağzına'])) return 'korku_hayalet';
  if (metindeVar(d, ['zirve', 'gözü pek', 'baş koy', 'kendi yolunu'])) return 'zirve_bayrak';
  if (metindeVar(d, ['kupa', 'başarı', 'yüz akıyla', 'birinci'])) return 'kupa_basari';
  if (metindeVar(d, ['dost', 'yıldızı barış', 'özlem gider', 'söz birliği', 'fikir birliği', 'el ele'])) return 'kopru_dostluk';

  // Anlamdan ikincil güçlü yakalama
  if (metindeVar(a, ['kork', 'ürper'])) return 'korku_hayalet';
  if (metindeVar(a, ['öfke', 'sinirlen'])) return 'ates_puskurme';
  if (metindeVar(a, ['sevin', 'mutlu'])) return 'agiz_kulak';
  if (metindeVar(a, ['ağla', 'gözyaş'])) return 'goz_dolu';
  if (metindeVar(a, ['para', 'harcama', 'tasarruf'])) return 'terazi_olcu';
  if (metindeVar(a, ['dinle'])) return 'kulak_dinleme';

  return null;
}

export function sahneElemanlariUret(
  sahne: SahneTipi,
  karakter: 'kiz' | 'erkek' | 'nesne',
  deyim?: string,
  anlam?: string
): SvgEleman[] {
  const zemin: SvgEleman[] = [
    {
      tag: 'rect',
      attrs: { x: 4, y: 4, width: 212, height: 148, rx: 16, fill: '#F8FAFC' },
    },
    {
      tag: 'ellipse',
      attrs: { cx: 110, cy: 144, rx: 76, ry: 8, fill: '#E2E8F0' },
    },
  ];

  const aksesuar: SvgEleman[] = [];
  const onKatman: SvgEleman[] = [];
  const kSec: KarakterSecenekleri = { ifade: 'dikkat' };

  const tema = deyimTemasiBul(deyim, anlam);

  if (tema) {
    switch (tema) {
      case 'etek_zil': {
        kSec.ifade = 'mutlu';
        kSec.etekZil = true;
        kSec.yKayma = -4;
        aksesuar.push(...zilCiz(38, 42, 1.0, -1), ...zilCiz(182, 42, 1.0, 1));
        elEkle(aksesuar, 'text', { x: 58, y: 34, 'font-size': 16, 'font-weight': 800, fill: '#EA580C' }, '♪');
        elEkle(aksesuar, 'text', { x: 158, y: 32, 'font-size': 16, 'font-weight': 800, fill: '#EC4899' }, '♫');
        aksesuar.push(yildizCiz(30, 80, 7, '#FACC15'), yildizCiz(190, 78, 7, '#38BDF8'));
        break;
      }
      case 'etek_ates': {
        kSec.ifade = 'korku';
        kSec.etekAtes = true;
        kSec.terDamla = true;
        kSec.yKayma = -4;
        elEkle(aksesuar, 'text', { x: 34, y: 54, 'font-size': 24, 'font-weight': 900, fill: '#EF4444' }, '!');
        elEkle(aksesuar, 'text', { x: 186, y: 54, 'font-size': 24, 'font-weight': 900, fill: '#EF4444' }, '!');
        elEkle(aksesuar, 'path', { d: 'M 28 118 Q 42 108 54 118', fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 166 118 Q 180 108 192 118', fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'burun_buhar': {
        kSec.ifade = 'ofke';
        kSec.burunBuhar = true;
        elEkle(aksesuar, 'path', { d: 'M 40 44 L 56 54 M 36 58 L 52 60', stroke: '#DC2626', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 180 44 L 164 54 M 184 58 L 168 60', stroke: '#DC2626', 'stroke-width': 3, 'stroke-linecap': 'round' });
        break;
      }
      case 'burun_buyuk': {
        kSec.ifade = 'kibir';
        kSec.burunBuyuk = true;
        kSec.xKayma = -14;
        elEkle(aksesuar, 'path', {
          d: 'M 146 42 C 146 30 168 28 174 36 C 184 36 186 48 174 50 L 148 50 C 138 50 138 42 146 42 Z',
          fill: '#E0F2FE',
          stroke: '#60A5FA',
          'stroke-width': 1.8,
        });
        elEkle(aksesuar, 'path', { d: 'M 152 64 L 178 44', stroke: '#94A3B8', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
        break;
      }
      case 'agiz_kulak': {
        kSec.ifade = 'mutlu';
        kSec.agizKulak = true;
        aksesuar.push(
          ...kalpCiz(42, 48, 18, '#F43F5E'),
          ...kalpCiz(178, 46, 16, '#FB7185'),
          yildizCiz(44, 96, 8, '#FACC15'),
          yildizCiz(176, 94, 8, '#FACC15')
        );
        break;
      }
      case 'agiz_bakla': {
        kSec.ifade = 'saskin';
        kSec.agizBakla = true;
        kSec.xKayma = -24;
        // Ağızdan saçılan yeşil baklalar
        elEkle(onKatman, 'ellipse', { cx: 118, cy: 96, rx: 9, ry: 5, fill: '#22C55E', stroke: '#14532D', 'stroke-width': 1.8, transform: 'rotate(-18 118 96)' });
        elEkle(onKatman, 'ellipse', { cx: 140, cy: 86, rx: 9, ry: 5, fill: '#4ADE80', stroke: '#14532D', 'stroke-width': 1.8, transform: 'rotate(20 140 86)' });
        elEkle(onKatman, 'ellipse', { cx: 158, cy: 102, rx: 9, ry: 5, fill: '#22C55E', stroke: '#14532D', 'stroke-width': 1.8, transform: 'rotate(-10 158 102)' });
        elEkle(aksesuar, 'path', {
          d: 'M 136 28 H 196 A 10 10 0 0 1 206 38 V 60 A 10 10 0 0 1 196 70 H 154 L 138 80 L 144 70 H 136 A 10 10 0 0 1 126 60 V 38 A 10 10 0 0 1 136 28 Z',
          fill: '#FFFFFF',
          stroke: '#0F172A',
          'stroke-width': 2,
        });
        elEkle(aksesuar, 'text', { x: 166, y: 54, 'font-size': 15, 'font-weight': 800, fill: '#DC2626', 'text-anchor': 'middle' }, 'SIR!');
        break;
      }
      case 'agiz_bicak_sus': {
        kSec.ifade = 'uzgun';
        kSec.agizKapali = true;
        kSec.xKayma = -14;
        // Asma kilit ve bıçak simgesi
        elEkle(aksesuar, 'path', {
          d: 'M 156 54 V 44 A 11 11 0 0 1 178 44 V 54',
          fill: 'none',
          stroke: '#475569',
          'stroke-width': 3.5,
        });
        elEkle(aksesuar, 'rect', { x: 150, y: 54, width: 34, height: 26, rx: 5, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 167, cy: 65, r: 3, fill: '#0F172A' });
        elEkle(aksesuar, 'rect', { x: 152, y: 102, width: 32, height: 8, rx: 3, fill: '#CBD5E1', stroke: '#0F172A', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'rect', { x: 184, y: 101, width: 16, height: 10, rx: 3, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 1.6 });
        break;
      }
      case 'agiz_bal': {
        kSec.ifade = 'mutlu';
        kSec.agizBal = true;
        kSec.xKayma = -20;
        // Bal kavanozu ve damlalar
        elEkle(aksesuar, 'rect', { x: 150, y: 66, width: 42, height: 48, rx: 12, fill: '#FBBF24', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 154, y: 58, width: 34, height: 10, rx: 3, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'path', { d: 'M 152 72 Q 162 84 170 72 Q 178 86 190 72', fill: '#F59E0B', stroke: '#B45309', 'stroke-width': 1.4 });
        elEkle(aksesuar, 'text', { x: 171, y: 98, 'font-size': 12, 'font-weight': 800, fill: '#78350F', 'text-anchor': 'middle' }, 'BAL');
        break;
      }
      case 'agiz_su_yemek': {
        kSec.ifade = 'mutlu';
        kSec.agizSu = true;
        kSec.xKayma = -28;
        // Dumanı tüten sıcak börek / kurabiye tabağı
        elEkle(aksesuar, 'ellipse', { cx: 164, cy: 112, rx: 38, ry: 12, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 138 108 C 138 82, 190 82, 190 108 Z', fill: '#F59E0B', stroke: '#78350F', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 154, cy: 96, r: 2, fill: '#FEF3C7' });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 92, r: 2, fill: '#FEF3C7' });
        elEkle(aksesuar, 'circle', { cx: 176, cy: 98, r: 2, fill: '#FEF3C7' });
        elEkle(aksesuar, 'path', { d: 'M 152 76 Q 147 64 154 54', fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 168 74 Q 163 62 170 52', fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
        break;
      }
      case 'agiz_acik_saskin': {
        kSec.ifade = 'saskin';
        elEkle(aksesuar, 'text', { x: 40, y: 60, 'font-size': 34, 'font-weight': 900, fill: '#EF4444', 'text-anchor': 'middle' }, '!');
        elEkle(aksesuar, 'text', { x: 180, y: 58, 'font-size': 32, 'font-weight': 900, fill: '#F59E0B', 'text-anchor': 'middle' }, '?!');
        break;
      }
      case 'kulak_kupe': {
        kSec.ifade = 'dikkat';
        kSec.kupe = true;
        kSec.xKayma = -14;
        // Büyük parlak altın küpe detayı + ampul
        elEkle(aksesuar, 'circle', { cx: 166, cy: 62, r: 16, fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 160, y: 78, width: 12, height: 8, rx: 2, fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'line', { x1: 166, y1: 34, x2: 166, y2: 40, stroke: '#EAB308', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 142, y1: 46, x2: 148, y2: 50, stroke: '#EAB308', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 190, y1: 46, x2: 184, y2: 50, stroke: '#EAB308', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'kulak_dinleme': {
        kSec.ifade = 'dikkat';
        kSec.kulakBuyuk = true;
        kSec.xKayma = -14;
        // Ses dalgaları
        elEkle(aksesuar, 'path', { d: 'M 152 66 Q 162 78 152 90', fill: 'none', stroke: '#2563EB', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 164 56 Q 178 78 164 100', fill: 'none', stroke: '#3B82F6', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 176 46 Q 194 78 176 110', fill: 'none', stroke: '#60A5FA', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        break;
      }
      case 'kulak_tikali': {
        kSec.ifade = 'uzgun';
        kSec.kulakTikali = true;
        elEkle(aksesuar, 'path', { d: 'M 30 62 L 54 74 L 38 82', fill: 'none', stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 190 62 L 166 74 L 182 82', fill: 'none', stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'sut_kedi': {
        kSec.gizle = true;
        // Devrilmiş süt tası ve dökülen süt birikintisi + mahcup kedi
        elEkle(aksesuar, 'ellipse', { cx: 142, cy: 130, rx: 46, ry: 11, fill: '#FFFFFF', stroke: '#93C5FD', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 136 96 L 168 90 L 174 114 L 142 120 Z', fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 2, 'stroke-linejoin': 'round' });
        // Kedi gövdesi & kafası
        elEkle(aksesuar, 'ellipse', { cx: 74, cy: 112, rx: 22, ry: 24, fill: '#FDBA74', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'path', { d: 'M 52 124 Q 32 114 40 94', fill: 'none', stroke: '#FB923C', 'stroke-width': 6, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '54,68 58,46 70,62', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '78,62 90,46 94,68', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 74, cy: 76, r: 22, fill: '#FDBA74', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 66, cy: 74, r: 2.8, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 82, cy: 74, r: 2.8, fill: '#0F172A' });
        elEkle(aksesuar, 'polygon', { points: '71,80 77,80 74,84', fill: '#F43F5E' });
        elEkle(aksesuar, 'path', { d: 'M 68 88 Q 74 84 80 88', fill: 'none', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'ellipse', { cx: 59, cy: 81, rx: 4, ry: 2.3, fill: '#FDA4AF' });
        elEkle(aksesuar, 'ellipse', { cx: 89, cy: 81, rx: 4, ry: 2.3, fill: '#FDA4AF' });
        break;
      }
      case 'tilki_uyku': {
        kSec.gizle = true;
        // Kıvrılmış uyuyan turuncu tilki (bir gözü yarı açık)
        elEkle(aksesuar, 'ellipse', { cx: 112, cy: 116, rx: 46, ry: 22, fill: '#F97316', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'path', { d: 'M 142 120 Q 178 124 166 96 Q 150 96 140 110', fill: '#EA580C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 162, cy: 99, r: 6, fill: '#FFFFFF' });
        elEkle(aksesuar, 'polygon', { points: '66,76 68,54 82,70', fill: '#F97316', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '96,70 110,54 112,76', fill: '#F97316', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 89, cy: 88, rx: 24, ry: 18, fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 79, cy: 86, r: 3.5, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'circle', { cx: 79, cy: 86, r: 1.5, fill: '#0F172A' });
        elEkle(aksesuar, 'path', { d: 'M 94 86 Q 99 89 104 86', fill: 'none', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'text', { x: 136, y: 54, 'font-size': 15, 'font-weight': 800, fill: '#64748B' }, 'Zzz');
        break;
      }
      case 'aslan_cesur': {
        kSec.gizle = true;
        // Yeleli cesur aslan
        elEkle(aksesuar, 'circle', { cx: 110, cy: 78, r: 42, fill: '#B45309', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 110, cy: 78, r: 28, fill: '#FBBF24', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 99, cy: 74, r: 3.2, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 121, cy: 74, r: 3.2, fill: '#0F172A' });
        elEkle(aksesuar, 'polygon', { points: '104,82 116,82 110,88', fill: '#78350F' });
        elEkle(aksesuar, 'path', { d: 'M 100 94 Q 110 100 120 94', fill: 'none', stroke: '#0F172A', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'ellipse', { cx: 90, cy: 132, rx: 14, ry: 9, fill: '#FBBF24', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 130, cy: 132, rx: 14, ry: 9, fill: '#FBBF24', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      }
      case 'pabuc_dam': {
        kSec.gizle = true;
        // Ev çatısı (dam) ve çatının tepesinde eski pabuç
        elEkle(aksesuar, 'rect', { x: 46, y: 84, width: 128, height: 58, fill: '#FEF3C7', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 96, y: 104, width: 28, height: 38, rx: 4, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '34,86 110,36 186,86', fill: '#DC2626', stroke: '#0F172A', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
        // Çatıdaki pabuç
        elEkle(aksesuar, 'path', {
          d: 'M 122 34 L 138 34 L 144 44 L 160 44 C 166 44 166 54 158 54 L 122 54 Z',
          fill: '#78350F',
          stroke: '#0F172A',
          'stroke-width': 2,
          transform: 'rotate(-16 140 44)',
        });
        break;
      }
      case 'iki_ayak_pabuc': {
        kSec.gizle = true;
        // Tek dev ayakkabının içine sıkışmış iki bacak
        elEkle(aksesuar, 'rect', { x: 82, y: 36, width: 16, height: 48, rx: 6, fill: '#3B82F6', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 106, y: 36, width: 16, height: 48, rx: 6, fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', {
          d: 'M 68 80 L 130 80 L 142 104 C 164 104 170 132 146 132 L 66 132 Z',
          fill: '#D97706',
          stroke: '#0F172A',
          'stroke-width': 2.4,
          'stroke-linejoin': 'round',
        });
        elEkle(aksesuar, 'text', { x: 176, y: 66, 'font-size': 28, 'font-weight': 900, fill: '#EF4444' }, '!');
        break;
      }
      case 'cizme_sinir': {
        kSec.gizle = true;
        elEkle(aksesuar, 'line', { x1: 120, y1: 32, x2: 120, y2: 138, stroke: '#EF4444', 'stroke-width': 3.5, 'stroke-dasharray': '8 6' });
        elEkle(aksesuar, 'path', {
          d: 'M 72 44 L 106 44 L 108 102 L 154 102 C 164 102 166 124 152 124 L 70 124 Z',
          fill: '#7C2D12',
          stroke: '#0F172A',
          'stroke-width': 2.4,
          'stroke-linejoin': 'round',
        });
        break;
      }
      case 'kosan_ayakkabi': {
        kSec.gizle = true;
        // Hız çizgileriyle koşan spor ayakkabı
        elEkle(aksesuar, 'line', { x1: 24, y1: 80, x2: 64, y2: 80, stroke: '#38BDF8', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 32, y1: 96, x2: 68, y2: 96, stroke: '#38BDF8', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', {
          d: 'M 74 68 L 106 68 L 122 92 L 166 94 C 178 96 178 116 164 116 L 72 116 Z',
          fill: '#EF4444',
          stroke: '#0F172A',
          'stroke-width': 2.4,
          'stroke-linejoin': 'round',
        });
        elEkle(aksesuar, 'rect', { x: 70, y: 114, width: 102, height: 9, rx: 4, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'balik_kavak': {
        kSec.gizle = true;
        // Uzun yeşil kavak ağacı ve dalında oturan şaşkın balık
        elEkle(aksesuar, 'rect', { x: 102, y: 88, width: 16, height: 54, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 110, cy: 62, rx: 24, ry: 48, fill: '#22C55E', stroke: '#15803D', 'stroke-width': 2.2 });
        // Balık ağacın üstünde!
        elEkle(onKatman, 'ellipse', { cx: 112, cy: 52, rx: 22, ry: 12, fill: '#F97316', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(onKatman, 'polygon', { points: '88,52 74,42 74,62', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(onKatman, 'circle', { cx: 124, cy: 49, r: 2.5, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1 });
        elEkle(onKatman, 'text', { x: 160, y: 54, 'font-size': 22, 'font-weight': 900, fill: '#EF4444' }, '?!');
        break;
      }
      case 'sudan_balik': {
        kSec.gizle = true;
        elEkle(aksesuar, 'ellipse', { cx: 52, cy: 124, rx: 38, ry: 14, fill: '#38BDF8', stroke: '#0284C7', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 148, cy: 108, rx: 28, ry: 16, fill: '#F97316', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'polygon', { points: '176,108 194,96 194,120', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 134, cy: 104, r: 4, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'circle', { cx: 134, cy: 104, r: 1.5, fill: '#0F172A' });
        elEkle(aksesuar, 'ellipse', { cx: 126, cy: 114, rx: 3.5, ry: 4.5, fill: '#991B1B' });
        elEkle(aksesuar, 'text', { x: 146, y: 74, 'font-size': 22, 'font-weight': 900, fill: '#EF4444' }, '?');
        break;
      }
      case 'kurek_tekne': {
        kSec.gizle = true;
        // Dalgalı deniz, ahşap sandal ve kürekler
        elEkle(aksesuar, 'path', { d: 'M 72 86 L 148 86 L 136 112 L 84 112 Z', fill: '#B45309', stroke: '#0F172A', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
        elEkle(aksesuar, 'line', { x1: 96, y1: 86, x2: 74, y2: 126, stroke: '#F59E0B', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 124, y1: 86, x2: 146, y2: 126, stroke: '#F59E0B', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 22 118 Q 44 106 66 118 Q 88 130 110 118 Q 132 106 154 118 Q 176 130 198 118', fill: 'none', stroke: '#0284C7', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 22 132 Q 44 120 66 132 Q 88 144 110 132 Q 132 120 154 132 Q 176 144 198 132', fill: 'none', stroke: '#38BDF8', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 94 48 A 18 18 0 1 1 88 70', fill: 'none', stroke: '#64748B', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'iki_kus_tas': {
        kSec.gizle = true;
        // Bir taşla iki kuş
        elEkle(aksesuar, 'line', { x1: 42, y1: 112, x2: 186, y2: 96, stroke: '#78350F', 'stroke-width': 5, 'stroke-linecap': 'round' });
        // Kuş 1
        elEkle(aksesuar, 'circle', { cx: 122, cy: 84, r: 13, fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '110,82 102,85 110,88', fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.2 });
        elEkle(aksesuar, 'circle', { cx: 118, cy: 81, r: 1.8, fill: '#0F172A' });
        // Kuş 2
        elEkle(aksesuar, 'circle', { cx: 164, cy: 78, r: 13, fill: '#EC4899', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '152,76 144,79 152,82', fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.2 });
        elEkle(aksesuar, 'circle', { cx: 160, cy: 75, r: 1.8, fill: '#0F172A' });
        // Uçan tek taş ve yay izi
        elEkle(aksesuar, 'path', { d: 'M 36 74 Q 90 36 164 62', fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.4, 'stroke-dasharray': '5 4' });
        elEkle(aksesuar, 'circle', { cx: 52, cy: 62, r: 9, fill: '#64748B', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      }
      case 'pire_deve': {
        kSec.gizle = true;
        // Solda minik pire + büyüteç, sağda kocaman deve
        elEkle(aksesuar, 'circle', { cx: 46, cy: 108, r: 4, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 46, cy: 108, r: 16, fill: '#E0F2FE', 'fill-opacity': 0.55, stroke: '#0284C7', 'stroke-width': 2.5 });
        elEkle(aksesuar, 'line', { x1: 58, y1: 120, x2: 72, y2: 134, stroke: '#0F172A', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 72 92 L 96 92', stroke: '#EF4444', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '94,86 104,92 94,98', fill: '#EF4444' });
        // Deve silüeti
        elEkle(aksesuar, 'path', {
          d: 'M 118 134 V 100 Q 124 68 144 66 Q 158 66 164 88 Q 178 88 182 64 L 194 64 L 196 74 L 188 76 L 184 106 V 134 H 174 V 110 H 128 V 134 Z',
          fill: '#D97706',
          stroke: '#0F172A',
          'stroke-width': 2.2,
          'stroke-linejoin': 'round',
        });
        break;
      }
      case 'devede_kulak': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', {
          d: 'M 56 134 V 96 Q 66 56 96 56 Q 116 56 124 84 Q 144 84 150 54 L 168 54 L 172 68 L 158 72 L 152 106 V 134 H 140 V 108 H 72 V 134 Z',
          fill: '#F59E0B',
          stroke: '#0F172A',
          'stroke-width': 2.2,
          'stroke-linejoin': 'round',
        });
        // Küçük kulak daire içinde vurgulanmış
        elEkle(aksesuar, 'ellipse', { cx: 148, cy: 52, rx: 4, ry: 7, fill: '#FDE68A', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'circle', { cx: 148, cy: 52, r: 15, fill: 'none', stroke: '#EF4444', 'stroke-width': 2.2, 'stroke-dasharray': '4 3' });
        break;
      }
      case 'okuz_buzagi': {
        kSec.gizle = true;
        elEkle(aksesuar, 'ellipse', { cx: 112, cy: 90, rx: 44, ry: 26, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 64, cy: 84, r: 18, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'path', { d: 'M 52 70 Q 44 54 58 60', fill: 'none', stroke: '#FEF3C7', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 76 70 Q 84 54 70 60', fill: 'none', stroke: '#FEF3C7', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'circle', { cx: 114, cy: 122, r: 13, fill: '#E0F2FE', stroke: '#0284C7', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'line', { x1: 124, y1: 132, x2: 136, y2: 142, stroke: '#0F172A', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'kazan_kafa': {
        kSec.ifade = 'ofke';
        kSec.kafaKazan = true;
        kSec.yKayma = 8;
        elEkle(aksesuar, 'path', { d: 'M 40 52 L 54 60 L 42 70 L 56 78', fill: 'none', stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 180 52 L 166 60 L 178 70 L 164 78', fill: 'none', stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'pusula_karisik': {
        kSec.ifade = 'saskin';
        kSec.xKayma = -24;
        // Soru işaretleri ve pusula
        elEkle(aksesuar, 'text', { x: 86, y: 40, 'font-size': 20, 'font-weight': 900, fill: '#7C3AED', 'text-anchor': 'middle' }, '?');
        elEkle(aksesuar, 'circle', { cx: 164, cy: 82, r: 28, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'polygon', { points: '164,60 171,82 164,104 157,82', fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 1.4, transform: 'rotate(35 164 82)' });
        elEkle(aksesuar, 'circle', { cx: 164, cy: 82, r: 3.5, fill: '#0F172A' });
        break;
      }
      case 'karin_zil': {
        kSec.ifade = 'uzgun';
        kSec.yKayma = -8;
        onKatman.push(...zilCiz(110, 126, 0.95, 0));
        elEkle(aksesuar, 'path', { d: 'M 152 38 C 152 24 186 24 186 38 C 186 52 152 52 152 38 Z', fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'ellipse', { cx: 169, cy: 38, rx: 10, ry: 6, fill: '#F59E0B', stroke: '#78350F', 'stroke-width': 1.4 });
        break;
      }
      case 'kalp_kirik': {
        kSec.ifade = 'uzgun';
        kSec.xKayma = -24;
        onKatman.push(...kalpCiz(164, 78, 52, '#EF4444', true, false));
        break;
      }
      case 'kalp_tas': {
        kSec.ifade = 'ofke';
        kSec.xKayma = -24;
        onKatman.push(...kalpCiz(164, 78, 52, '#94A3B8', false, true));
        break;
      }
      case 'kalp_cicek': {
        kSec.ifade = 'mutlu';
        kSec.xKayma = -22;
        onKatman.push(...kalpCiz(164, 68, 44, '#F43F5E', false, false));
        elEkle(onKatman, 'line', { x1: 164, y1: 104, x2: 164, y2: 132, stroke: '#16A34A', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        elEkle(onKatman, 'circle', { cx: 164, cy: 100, r: 8, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.6 });
        break;
      }
      case 'ates_puskurme': {
        kSec.ifade = 'ofke';
        kSec.atesNefes = true;
        kSec.xKayma = -24;
        elEkle(onKatman, 'path', {
          d: 'M 94 94 Q 134 62 186 78 Q 162 96 192 104 Q 144 122 94 94 Z',
          fill: '#F97316',
          stroke: '#DC2626',
          'stroke-width': 2,
        });
        elEkle(onKatman, 'path', {
          d: 'M 102 94 Q 134 78 166 88 Q 142 106 102 94 Z',
          fill: '#FACC15',
        });
        break;
      }
      case 'kuplere_binmek': {
        kSec.ifade = 'ofke';
        kSec.olcek = 0.72;
        kSec.yKayma = -28;
        elEkle(aksesuar, 'ellipse', { cx: 84, cy: 118, rx: 22, ry: 20, fill: '#C2410C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 136, cy: 118, rx: 22, ry: 20, fill: '#EA580C', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 72, y: 94, width: 24, height: 7, rx: 3, fill: '#9A3412', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'rect', { x: 124, y: 94, width: 24, height: 7, rx: 3, fill: '#C2410C', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'ates_pahasi': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 64 126 Q 60 54 110 26 Q 160 54 156 126 Z', fill: '#F97316', stroke: '#DC2626', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 82, y: 68, width: 56, height: 34, rx: 6, fill: '#FEF08A', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'text', { x: 110, y: 91, 'font-size': 18, 'font-weight': 900, fill: '#DC2626', 'text-anchor': 'middle' }, '₺₺₺');
        break;
      }
      case 'bardak_damla': {
        kSec.gizle = true;
        // Taşan su bardağı ve düşen son damla
        elEkle(aksesuar, 'path', { d: 'M 80 54 L 88 134 H 132 L 140 54 Z', fill: '#E0F2FE', stroke: '#0F172A', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'path', { d: 'M 82 62 L 88 132 H 132 L 138 62 Z', fill: '#38BDF8' });
        elEkle(aksesuar, 'path', { d: 'M 80 62 Q 70 76 74 106', fill: 'none', stroke: '#38BDF8', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 140 62 Q 150 76 146 106', fill: 'none', stroke: '#38BDF8', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 110 24 C 118 36 112 46 110 46 C 108 46 102 36 110 24 Z', fill: '#0284C7', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      }
      case 'asmis_su_tuz': {
        kSec.gizle = true;
        // Kaynayan tencere ve üzerine su/tuz döken sürahi
        elEkle(aksesuar, 'rect', { x: 64, y: 84, width: 82, height: 50, rx: 12, fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'rect', { x: 54, y: 92, width: 10, height: 10, rx: 3, fill: '#475569' });
        elEkle(aksesuar, 'rect', { x: 146, y: 92, width: 10, height: 10, rx: 3, fill: '#475569' });
        elEkle(aksesuar, 'path', { d: 'M 146 32 L 176 42 L 164 66 L 134 56 Z', fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 134 56 Q 112 64 106 84', fill: 'none', stroke: '#0284C7', 'stroke-width': 4.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'yagmur_dolu': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 54 44 C 54 24 88 20 98 34 C 118 22 146 30 144 48 C 160 50 160 66 144 66 H 58 C 44 66 42 46 54 44 Z', fill: '#475569', stroke: '#0F172A', 'stroke-width': 2.2 });
        // Dolu taneleri
        elEkle(aksesuar, 'circle', { cx: 68, cy: 82, r: 5, fill: '#FFFFFF', stroke: '#38BDF8', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 96, cy: 76, r: 5.5, fill: '#FFFFFF', stroke: '#38BDF8', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 128, cy: 84, r: 5, fill: '#FFFFFF', stroke: '#38BDF8', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 150, cy: 78, r: 4.5, fill: '#FFFFFF', stroke: '#38BDF8', 'stroke-width': 2 });
        // Şemsiye
        elEkle(aksesuar, 'path', { d: 'M 66 112 C 74 84 146 84 154 112 Z', fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'path', { d: 'M 110 112 V 134 A 6 6 0 0 1 98 134', fill: 'none', stroke: '#0F172A', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        break;
      }
      case 'kar_dag': {
        kSec.gizle = true;
        elEkle(aksesuar, 'polygon', { points: '34,136 86,52 138,136', fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'polygon', { points: '96,136 144,44 192,136', fill: '#64748B', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'polygon', { points: '70,78 86,52 102,78 92,72 86,80 80,72', fill: '#FFFFFF' });
        elEkle(aksesuar, 'polygon', { points: '126,76 144,44 162,76 151,70 144,78 137,70', fill: '#FFFFFF' });
        elEkle(aksesuar, 'circle', { cx: 54, cy: 36, r: 4, fill: '#BAE6FD', stroke: '#0284C7', 'stroke-width': 1 });
        elEkle(aksesuar, 'circle', { cx: 112, cy: 28, r: 4, fill: '#BAE6FD', stroke: '#0284C7', 'stroke-width': 1 });
        elEkle(aksesuar, 'circle', { cx: 176, cy: 38, r: 4, fill: '#BAE6FD', stroke: '#0284C7', 'stroke-width': 1 });
        break;
      }
      case 'buz_erime': {
        kSec.gizle = true;
        elEkle(aksesuar, 'circle', { cx: 168, cy: 42, r: 18, fill: '#FACC15', stroke: '#EA580C', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 64, y: 74, width: 38, height: 38, rx: 6, fill: '#BAE6FD', stroke: '#0284C7', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 110, y: 82, width: 34, height: 34, rx: 6, fill: '#7DD3FC', stroke: '#0284C7', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'ellipse', { cx: 106, cy: 122, rx: 56, ry: 12, fill: '#38BDF8', 'fill-opacity': 0.5, stroke: '#0284C7', 'stroke-width': 1.8 });
        break;
      }
      case 'igne_kalabalik': {
        kSec.gizle = true;
        // Sıkışık kalabalık kafa kümeleri ve tepede duran iğne
        const renkler = ['#FB7185', '#38BDF8', '#FACC15', '#4ADE80', '#A78BFA', '#FB923C'];
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          for (let cIdx = 0; cIdx < 6; cIdx++) {
            const hx = 44 + cIdx * 26 + (rIdx % 2) * 8;
            const hy = 92 + rIdx * 26;
            elEkle(aksesuar, 'circle', { cx: hx, cy: hy, r: 13, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 1.8 });
            elEkle(aksesuar, 'path', { d: `M ${hx - 13} ${hy - 2} A 13 13 0 0 1 ${hx + 13} ${hy - 2} Z`, fill: renkler[(cIdx + rIdx) % renkler.length] });
          }
        }
        // Düşemeyen iğne
        elEkle(aksesuar, 'line', { x1: 110, y1: 20, x2: 110, y2: 64, stroke: '#475569', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'ellipse', { cx: 110, cy: 20, rx: 3.5, ry: 6, fill: 'none', stroke: '#475569', 'stroke-width': 2 });
        break;
      }
      case 'igne_kuyu': {
        kSec.gizle = true;
        // Taş kuyu ve yanında iğne
        elEkle(aksesuar, 'rect', { x: 64, y: 80, width: 68, height: 52, rx: 6, fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'ellipse', { cx: 98, cy: 80, rx: 34, ry: 10, fill: '#0F172A' });
        elEkle(aksesuar, 'line', { x1: 162, y1: 48, x2: 144, y2: 120, stroke: '#475569', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'circle', { cx: 163, cy: 44, r: 4.5, fill: 'none', stroke: '#475569', 'stroke-width': 2 });
        break;
      }
      case 'pamuk_iplik': {
        kSec.gizle = true;
        elEkle(aksesuar, 'line', { x1: 110, y1: 16, x2: 110, y2: 96, stroke: '#94A3B8', 'stroke-width': 2, 'stroke-dasharray': '3 2' });
        elEkle(aksesuar, 'rect', { x: 84, y: 96, width: 52, height: 38, rx: 8, fill: '#334155', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'text', { x: 110, y: 121, 'font-size': 13, 'font-weight': 800, fill: '#FFFFFF', 'text-anchor': 'middle' }, 'AĞIR');
        break;
      }
      case 'elek_ince': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        // Elek ve büyüteç
        elEkle(aksesuar, 'ellipse', { cx: 164, cy: 82, rx: 32, ry: 14, fill: '#FDE68A', stroke: '#92400E', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'line', { x1: 144, y1: 82, x2: 184, y2: 82, stroke: '#92400E', 'stroke-width': 1.2 });
        elEkle(aksesuar, 'line', { x1: 164, y1: 72, x2: 164, y2: 92, stroke: '#92400E', 'stroke-width': 1.2 });
        elEkle(aksesuar, 'circle', { cx: 164, cy: 118, r: 12, fill: '#E0F2FE', stroke: '#0284C7', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'line', { x1: 173, y1: 127, x2: 186, y2: 138, stroke: '#0F172A', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'balta_tas': {
        kSec.gizle = true;
        // Kaya ve taşa vuran balta + kıvılcımlar
        elEkle(aksesuar, 'polygon', { points: '56,136 74,90 124,86 146,136', fill: '#64748B', stroke: '#0F172A', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
        elEkle(aksesuar, 'line', { x1: 176, y1: 38, x2: 112, y2: 88, stroke: '#92400E', 'stroke-width': 6, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '104,74 128,64 126,96 98,90', fill: '#CBD5E1', stroke: '#0F172A', 'stroke-width': 2 });
        aksesuar.push(yildizCiz(96, 80, 9, '#FACC15'));
        break;
      }
      case 'orman_agac': {
        kSec.gizle = true;
        elEkle(aksesuar, 'rect', { x: 54, y: 102, width: 12, height: 34, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '34,106 60,52 86,106', fill: '#16A34A', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 104, y: 96, width: 14, height: 42, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '78,100 111,34 144,100', fill: '#22C55E', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 156, y: 104, width: 12, height: 32, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '136,108 162,56 188,108', fill: '#15803D', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      }
      case 'cam_devirmek': {
        kSec.ifade = 'mahcup';
        kSec.xKayma = -32;
        // Yana devrilen çam ağacı
        elEkle(aksesuar, 'rect', { x: 144, y: 108, width: 14, height: 30, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 2, transform: 'rotate(38 150 120)' });
        elEkle(aksesuar, 'polygon', { points: '124,106 164,34 188,116', fill: '#16A34A', stroke: '#0F172A', 'stroke-width': 2, transform: 'rotate(34 156 86)' });
        elEkle(aksesuar, 'text', { x: 186, y: 42, 'font-size': 24, 'font-weight': 900, fill: '#EF4444' }, '!');
        break;
      }
      case 'cuval_incir': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 44 102 C 44 68 106 68 106 102 L 106 132 H 44 Z', fill: '#D97706', stroke: '#0F172A', 'stroke-width': 2.2, transform: 'rotate(-24 75 104)' });
        // Dökülen mor incirler
        elEkle(aksesuar, 'circle', { cx: 124, cy: 118, r: 9, fill: '#7C3AED', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'circle', { cx: 146, cy: 124, r: 9, fill: '#9333EA', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'circle', { cx: 168, cy: 116, r: 9, fill: '#7C3AED', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'circle', { cx: 138, cy: 102, r: 8, fill: '#A855F7', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'mum_arama': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        // Parlayan mum ve büyüteç
        elEkle(aksesuar, 'rect', { x: 156, y: 74, width: 22, height: 52, rx: 4, fill: '#FEF3C7', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 167, cy: 128, rx: 22, ry: 6, fill: '#F59E0B', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 167 42 C 176 54 174 68 167 68 C 160 68 158 54 167 42 Z', fill: '#F97316', stroke: '#EA580C', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'circle', { cx: 167, cy: 56, r: 24, fill: '#FEF08A', 'fill-opacity': 0.35 });
        break;
      }
      case 'kumbara_birikim': {
        kSec.ifade = 'mutlu';
        kSec.xKayma = -22;
        elEkle(aksesuar, 'ellipse', { cx: 166, cy: 106, rx: 26, ry: 20, fill: '#F472B6', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 186, cy: 102, r: 6, fill: '#FBCFE8', stroke: '#0F172A', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'line', { x1: 158, y1: 88, x2: 174, y2: 88, stroke: '#0F172A', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 58, r: 12, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 2 });
        elEkle(aksesuar, 'text', { x: 166, y: 63, 'font-size': 13, 'font-weight': 900, fill: '#854D0E', 'text-anchor': 'middle' }, '₺');
        break;
      }
      case 'para_sacmak': {
        kSec.ifade = 'saskin';
        kSec.xKayma = -18;
        elEkle(aksesuar, 'circle', { cx: 154, cy: 48, r: 11, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'text', { x: 154, y: 52, 'font-size': 12, 'font-weight': 800, fill: '#854D0E', 'text-anchor': 'middle' }, '₺');
        elEkle(aksesuar, 'circle', { cx: 184, cy: 68, r: 10, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'text', { x: 184, y: 72, 'font-size': 11, 'font-weight': 800, fill: '#854D0E', 'text-anchor': 'middle' }, '₺');
        elEkle(aksesuar, 'circle', { cx: 164, cy: 102, r: 10, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'text', { x: 164, y: 106, 'font-size': 11, 'font-weight': 800, fill: '#854D0E', 'text-anchor': 'middle' }, '₺');
        break;
      }
      case 'terazi_olcu': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -26;
        // Adalet/ölçü terazisi
        elEkle(aksesuar, 'line', { x1: 164, y1: 54, x2: 164, y2: 128, stroke: '#0F172A', 'stroke-width': 3 });
        elEkle(aksesuar, 'rect', { x: 142, y: 126, width: 44, height: 8, rx: 3, fill: '#64748B', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'line', { x1: 130, y1: 66, x2: 198, y2: 66, stroke: '#0F172A', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 130 66 L 120 94 H 140 Z', fill: 'none', stroke: '#CA8A04', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'path', { d: 'M 198 66 L 188 94 H 208 Z', fill: 'none', stroke: '#CA8A04', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'ellipse', { cx: 130, cy: 96, rx: 12, ry: 4, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'ellipse', { cx: 198, cy: 96, rx: 12, ry: 4, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      }
      case 'yorgan_ayak': {
        kSec.gizle = true;
        // Yatak, renkli yorgan ve ucunda tam sığan iki ayak
        elEkle(aksesuar, 'rect', { x: 36, y: 82, width: 134, height: 48, rx: 8, fill: '#60A5FA', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 36, y: 74, width: 26, height: 18, rx: 6, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 64, y: 78, width: 100, height: 50, rx: 8, fill: '#F472B6', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'ellipse', { cx: 174, cy: 98, rx: 10, ry: 7, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 174, cy: 114, rx: 10, ry: 7, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      }
      case 'koltuk_tembel': {
        kSec.ifade = 'mutlu';
        kSec.olcek = 0.85;
        kSec.yKayma = -6;
        elEkle(aksesuar, 'rect', { x: 46, y: 78, width: 128, height: 58, rx: 14, fill: '#A78BFA', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 38, y: 92, width: 18, height: 44, rx: 8, fill: '#8B5CF6', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 164, y: 92, width: 18, height: 44, rx: 8, fill: '#8B5CF6', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'text', { x: 176, y: 46, 'font-size': 16, 'font-weight': 800, fill: '#64748B' }, 'Zzz');
        break;
      }
      case 'el_ustunde': {
        kSec.ifade = 'mutlu';
        kSec.olcek = 0.86;
        kSec.yKayma = -12;
        elEkle(onKatman, 'path', { d: 'M 42 122 C 62 112 90 124 110 124 C 130 124 158 112 178 122 L 172 138 H 48 Z', fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
        aksesuar.push(yildizCiz(40, 44, 8, '#FACC15'), yildizCiz(180, 44, 8, '#FACC15'));
        break;
      }
      case 'tac_bas': {
        kSec.ifade = 'mutlu';
        kSec.tac = true;
        kSec.yKayma = 8;
        aksesuar.push(yildizCiz(42, 48, 8, '#FACC15'), yildizCiz(178, 48, 8, '#FACC15'));
        break;
      }
      case 'el_yardim': {
        kSec.ifade = 'mutlu';
        kSec.yKayma = -6;
        // Yardımlaşan iki el
        elEkle(aksesuar, 'path', { d: 'M 22 104 L 60 104 L 74 96 L 68 118 L 22 118 Z', fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 198 104 L 160 104 L 146 96 L 152 118 L 198 118 Z', fill: '#FBD3A4', stroke: '#0F172A', 'stroke-width': 2 });
        aksesuar.push(...kalpCiz(46, 52, 16, '#F43F5E'), ...kalpCiz(174, 52, 16, '#F43F5E'));
        break;
      }
      case 'kitap_okuma': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        // Açık kitap
        elEkle(aksesuar, 'rect', { x: 132, y: 74, width: 32, height: 48, rx: 3, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 164, y: 74, width: 32, height: 48, rx: 3, fill: '#EFF6FF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 138, y1: 86, x2: 158, y2: 86, stroke: '#94A3B8', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 138, y1: 96, x2: 158, y2: 96, stroke: '#94A3B8', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 170, y1: 86, x2: 190, y2: 86, stroke: '#94A3B8', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 170, y1: 96, x2: 190, y2: 96, stroke: '#94A3B8', 'stroke-width': 2 });
        break;
      }
      case 'murekkep_kalem': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'rect', { x: 146, y: 92, width: 34, height: 34, rx: 6, fill: '#1E293B', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 154, y: 82, width: 18, height: 10, rx: 2, fill: '#475569', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'path', { d: 'M 164 84 C 174 52 192 38 196 34 C 192 54 182 72 164 84 Z', fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'goz_dusme': {
        kSec.ifade = 'uzgun';
        kSec.xKayma = -22;
        elEkle(aksesuar, 'path', { d: 'M 136 52 Q 166 30 196 52 Q 166 74 136 52 Z', fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 52, r: 8, fill: '#3B82F6', stroke: '#0F172A', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'line', { x1: 166, y1: 82, x2: 166, y2: 120, stroke: '#EF4444', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '158,114 174,114 166,126', fill: '#EF4444' });
        break;
      }
      case 'goz_dort_acik': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        // Parlayan kocaman göz + hedef yıldız
        elEkle(aksesuar, 'path', { d: 'M 134 74 Q 166 48 198 74 Q 166 100 134 74 Z', fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 74, r: 10, fill: '#0284C7', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 74, r: 4, fill: '#0F172A' });
        aksesuar.push(yildizCiz(188, 42, 8, '#FACC15'));
        break;
      }
      case 'goz_boyama': {
        kSec.ifade = 'saskin';
        kSec.gozBoyali = true;
        kSec.xKayma = -14;
        // Boya fırçası
        elEkle(aksesuar, 'rect', { x: 158, y: 74, width: 12, height: 48, rx: 4, fill: '#D97706', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '154,74 174,74 170,52 158,52', fill: '#EC4899', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'pencere_bekle': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'rect', { x: 136, y: 36, width: 62, height: 74, rx: 6, fill: '#BAE6FD', stroke: '#78350F', 'stroke-width': 4 });
        elEkle(aksesuar, 'line', { x1: 167, y1: 36, x2: 167, y2: 110, stroke: '#78350F', 'stroke-width': 3 });
        elEkle(aksesuar, 'line', { x1: 136, y1: 73, x2: 198, y2: 73, stroke: '#78350F', 'stroke-width': 3 });
        elEkle(aksesuar, 'path', { d: 'M 140 108 Q 168 88 194 108', fill: '#22C55E' });
        break;
      }
      case 'saat_zaman': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'circle', { cx: 166, cy: 76, r: 28, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2.8 });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 76, r: 3, fill: '#0F172A' });
        elEkle(aksesuar, 'line', { x1: 166, y1: 76, x2: 166, y2: 56, stroke: '#0F172A', 'stroke-width': 2.8, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 166, y1: 76, x2: 182, y2: 76, stroke: '#EF4444', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'gece_gunduz': {
        kSec.ifade = 'dikkat';
        kSec.xKayma = -14;
        elEkle(aksesuar, 'circle', { cx: 42, cy: 48, r: 14, fill: '#FACC15', stroke: '#EA580C', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 178 34 A 15 15 0 1 0 192 56 A 12 12 0 1 1 178 34 Z', fill: '#93C5FD', stroke: '#1D4ED8', 'stroke-width': 1.8 });
        break;
      }
      case 'kopru_dostluk': {
        kSec.gizle = true;
        // İki yakayı birleştiren taş köprü + iki gülümseyen figür ve kalp
        elEkle(aksesuar, 'path', { d: 'M 34 128 Q 110 72 186 128', fill: 'none', stroke: '#D97706', 'stroke-width': 12, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 22 136 Q 66 126 110 136 Q 154 146 198 136', fill: 'none', stroke: '#38BDF8', 'stroke-width': 5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'circle', { cx: 70, cy: 78, r: 14, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 150, cy: 78, r: 14, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        aksesuar.push(...kalpCiz(110, 52, 22, '#F43F5E'));
        break;
      }
      case 'kopru_kirik': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 30 120 Q 64 92 94 94', fill: 'none', stroke: '#78350F', 'stroke-width': 10, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 190 120 Q 156 92 126 94', fill: 'none', stroke: '#78350F', 'stroke-width': 10, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 102 68 L 116 88 L 106 102', fill: 'none', stroke: '#EF4444', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 22 134 Q 66 124 110 134 Q 154 144 198 134', fill: 'none', stroke: '#38BDF8', 'stroke-width': 5 });
        break;
      }
      case 'korku_hayalet': {
        kSec.ifade = 'korku';
        kSec.terDamla = true;
        elEkle(aksesuar, 'path', { d: 'M 30 70 C 30 40 62 40 62 70 L 62 94 L 54 88 L 46 94 L 38 88 L 30 94 Z', fill: '#E2E8F0', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 40, cy: 58, r: 2.5, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 52, cy: 58, r: 2.5, fill: '#0F172A' });
        elEkle(aksesuar, 'polygon', { points: '172,32 162,56 174,56 164,82 186,50 174,50', fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.6 });
        break;
      }
      case 'zirve_bayrak': {
        kSec.ifade = 'mutlu';
        kSec.xKayma = -28;
        elEkle(aksesuar, 'polygon', { points: '116,140 162,56 206,140', fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'line', { x1: 162, y1: 56, x2: 162, y2: 24, stroke: '#0F172A', 'stroke-width': 2.6 });
        elEkle(aksesuar, 'polygon', { points: '162,24 194,34 162,44', fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 1.6 });
        break;
      }
      case 'ok_yay': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 72 34 Q 44 78 72 122', fill: 'none', stroke: '#92400E', 'stroke-width': 5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 72, y1: 34, x2: 72, y2: 122, stroke: '#64748B', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 94, y1: 78, x2: 176, y2: 78, stroke: '#0F172A', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '174,70 190,78 174,86', fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      }
      case 'ip_yurumek': {
        kSec.ifade = 'dikkat';
        kSec.olcek = 0.72;
        kSec.yKayma = -18;
        elEkle(aksesuar, 'line', { x1: 24, y1: 118, x2: 196, y2: 118, stroke: '#92400E', 'stroke-width': 3.5 });
        break;
      }
      case 'kupa_basari': {
        kSec.ifade = 'mutlu';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'path', { d: 'M 144 48 H 188 L 180 86 Q 166 96 152 86 Z', fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 162, y: 90, width: 8, height: 22, fill: '#CA8A04' });
        elEkle(aksesuar, 'rect', { x: 148, y: 112, width: 36, height: 10, rx: 3, fill: '#854D0E' });
        aksesuar.push(yildizCiz(166, 32, 8, '#FACC15'));
        break;
      }
      case 'ip_gogus': {
        kSec.ifade = 'mutlu';
        elEkle(onKatman, 'path', { d: 'M 22 108 Q 110 124 198 108', fill: 'none', stroke: '#EF4444', 'stroke-width': 6, 'stroke-linecap': 'round' });
        aksesuar.push(yildizCiz(40, 46, 8, '#FACC15'), yildizCiz(180, 46, 8, '#FACC15'));
        break;
      }
      case 'bicak_sirti': {
        kSec.gizle = true;
        elEkle(aksesuar, 'polygon', { points: '96,136 124,136 110,72', fill: '#CBD5E1', stroke: '#0F172A', 'stroke-width': 2.4 });
        elEkle(aksesuar, 'circle', { cx: 110, cy: 58, r: 13, fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 86 58 L 96 58 M 124 58 L 134 58', stroke: '#F59E0B', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      }
      case 'civi_cark': {
        kSec.gizle = true;
        elEkle(aksesuar, 'circle', { cx: 110, cy: 84, r: 28, fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 3, 'stroke-dasharray': '10 6' });
        elEkle(aksesuar, 'circle', { cx: 110, cy: 84, r: 10, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 54, y1: 116, x2: 110, y2: 84, stroke: '#92400E', 'stroke-width': 7, 'stroke-linecap': 'round' });
        break;
      }
      case 'kus_yuva': {
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 64 102 C 64 134 156 134 156 102 Z', fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 92, cy: 88, r: 14, fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 126, cy: 88, r: 14, fill: '#FB7185', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '104,88 112,86 112,92', fill: '#FACC15' });
        break;
      }
      case 'maymun_istah': {
        kSec.gizle = true;
        elEkle(aksesuar, 'circle', { cx: 110, cy: 84, r: 26, fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'circle', { cx: 82, cy: 82, r: 8, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 138, cy: 82, r: 8, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 110, cy: 90, rx: 18, ry: 14, fill: '#FDE6C4' });
        elEkle(aksesuar, 'circle', { cx: 102, cy: 78, r: 2.8, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 118, cy: 78, r: 2.8, fill: '#0F172A' });
        elEkle(aksesuar, 'path', { d: 'M 42 54 Q 36 74 52 80', fill: 'none', stroke: '#FACC15', 'stroke-width': 6, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'circle', { cx: 174, cy: 58, r: 11, fill: '#EC4899', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      }
      case 'zurafa_kar': {
        kSec.gizle = true;
        elEkle(aksesuar, 'rect', { x: 98, y: 58, width: 16, height: 74, rx: 6, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'ellipse', { cx: 112, cy: 54, rx: 16, ry: 11, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 96, y: 74, width: 22, height: 10, rx: 3, fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'circle', { cx: 52, cy: 48, r: 4, fill: '#BAE6FD' });
        elEkle(aksesuar, 'circle', { cx: 168, cy: 52, r: 4, fill: '#BAE6FD' });
        break;
      }
      case 'dag_fare': {
        kSec.gizle = true;
        elEkle(aksesuar, 'polygon', { points: '28,136 92,38 156,136', fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'ellipse', { cx: 166, cy: 124, rx: 12, ry: 8, fill: '#CBD5E1', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'circle', { cx: 158, cy: 116, r: 4, fill: '#CBD5E1', stroke: '#0F172A', 'stroke-width': 1.4 });
        break;
      }
      case 'kol_sivama': {
        kSec.ifade = 'mutlu';
        kSec.kolSivama = true;
        aksesuar.push(yildizCiz(40, 48, 8, '#FACC15'), yildizCiz(180, 48, 8, '#FACC15'));
        break;
      }
      case 'dev_aynasi': {
        kSec.ifade = 'kibir';
        kSec.xKayma = -26;
        elEkle(aksesuar, 'ellipse', { cx: 166, cy: 82, rx: 28, ry: 42, fill: '#E0F2FE', stroke: '#CA8A04', 'stroke-width': 4 });
        kSec.tac = true;
        break;
      }
      case 'gul_yuz': {
        kSec.ifade = 'mutlu';
        elEkle(aksesuar, 'circle', { cx: 44, cy: 54, r: 12, fill: '#F43F5E', stroke: '#881337', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 44, cy: 54, r: 5, fill: '#FDA4AF' });
        elEkle(aksesuar, 'circle', { cx: 176, cy: 54, r: 12, fill: '#F43F5E', stroke: '#881337', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 176, cy: 54, r: 5, fill: '#FDA4AF' });
        break;
      }
      case 'yuz_kizarma': {
        kSec.ifade = 'mahcup';
        kSec.terDamla = true;
        break;
      }
      case 'goz_dolu': {
        kSec.ifade = 'uzgun';
        kSec.gozyasi = true;
        break;
      }
      case 'gogus_kabarma': {
        kSec.ifade = 'mutlu';
        kSec.gogusKabarik = true;
        aksesuar.push(yildizCiz(42, 46, 8, '#FACC15'), yildizCiz(178, 46, 8, '#FACC15'));
        break;
      }
    }
  } else {
    // 40 SahneTipi'nin her biri için eksiksiz özel sahne
    switch (sahne) {
      case 'sevinc_zil':
        kSec.ifade = 'mutlu';
        kSec.etekZil = karakter === 'kiz';
        aksesuar.push(...zilCiz(42, 46, 1, -1), yildizCiz(176, 44, 10, '#FACC15'));
        break;
      case 'dikkat_yildiz':
        kSec.ifade = 'dikkat';
        aksesuar.push(yildizCiz(44, 48, 10, '#FACC15'), yildizCiz(176, 48, 10, '#38BDF8'));
        break;
      case 'ofke_buhar':
        kSec.ifade = 'ofke';
        kSec.burunBuhar = true;
        break;
      case 'mutlu_kalp':
        kSec.ifade = 'mutlu';
        aksesuar.push(...kalpCiz(44, 48, 22, '#F43F5E'), ...kalpCiz(176, 46, 18, '#FB7185'));
        break;
      case 'korku_hayalet':
        kSec.ifade = 'korku';
        kSec.terDamla = true;
        elEkle(aksesuar, 'path', { d: 'M 32 66 C 32 38 62 38 62 66 L 62 90 L 54 84 L 47 90 L 40 84 L 32 90 Z', fill: '#E2E8F0', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 42, cy: 54, r: 2.3, fill: '#0F172A' });
        elEkle(aksesuar, 'circle', { cx: 52, cy: 54, r: 2.3, fill: '#0F172A' });
        elEkle(aksesuar, 'text', { x: 176, y: 60, 'font-size': 28, 'font-weight': 900, fill: '#EF4444', 'text-anchor': 'middle' }, '!');
        break;
      case 'ogut_dusunce':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -18;
        elEkle(aksesuar, 'circle', { cx: 168, cy: 56, r: 16, fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 162, y: 72, width: 12, height: 8, rx: 2, fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      case 'zirve_bayrak':
        kSec.ifade = 'mutlu';
        kSec.xKayma = -26;
        elEkle(aksesuar, 'polygon', { points: '122,140 164,58 206,140', fill: '#94A3B8', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'line', { x1: 164, y1: 58, x2: 164, y2: 26, stroke: '#0F172A', 'stroke-width': 2.5 });
        elEkle(aksesuar, 'polygon', { points: '164,26 192,35 164,44', fill: '#EF4444', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      case 'sus_sir':
        kSec.ifade = 'uzgun';
        kSec.agizKapali = true;
        kSec.xKayma = -16;
        elEkle(aksesuar, 'rect', { x: 152, y: 54, width: 32, height: 26, rx: 5, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 158 54 V 44 A 10 10 0 0 1 178 44 V 54', fill: 'none', stroke: '#475569', 'stroke-width': 3 });
        break;
      case 'bakla_sir':
        kSec.ifade = 'saskin';
        kSec.agizBakla = true;
        kSec.xKayma = -22;
        elEkle(onKatman, 'ellipse', { cx: 122, cy: 94, rx: 8, ry: 4.5, fill: '#22C55E', stroke: '#14532D', 'stroke-width': 1.6 });
        elEkle(onKatman, 'ellipse', { cx: 144, cy: 84, rx: 8, ry: 4.5, fill: '#4ADE80', stroke: '#14532D', 'stroke-width': 1.6 });
        break;
      case 'birikim_kumbara':
        kSec.ifade = 'mutlu';
        kSec.xKayma = -22;
        elEkle(aksesuar, 'ellipse', { cx: 166, cy: 106, rx: 24, ry: 18, fill: '#F472B6', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'circle', { cx: 166, cy: 62, r: 11, fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 2 });
        elEkle(aksesuar, 'text', { x: 166, y: 66, 'font-size': 12, 'font-weight': 800, fill: '#854D0E', 'text-anchor': 'middle' }, '₺');
        break;
      case 'uzuntu_teselli':
      case 'duygulanma_gozyasi':
        kSec.ifade = 'uzgun';
        kSec.gozyasi = true;
        elEkle(aksesuar, 'path', { d: 'M 32 48 C 32 36 52 34 56 42 C 64 42 66 56 56 58 H 34 C 26 58 26 48 32 48 Z', fill: '#CBD5E1', stroke: '#64748B', 'stroke-width': 2 });
        break;
      case 'gozden_dusme':
        kSec.ifade = 'uzgun';
        kSec.xKayma = -22;
        elEkle(aksesuar, 'path', { d: 'M 140 52 Q 166 34 192 52 Q 166 70 140 52 Z', fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'line', { x1: 166, y1: 78, x2: 166, y2: 114, stroke: '#EF4444', 'stroke-width': 3, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'polygon', { points: '158,110 174,110 166,122', fill: '#EF4444' });
        break;
      case 'dinleme_okul':
        kSec.ifade = 'dikkat';
        kSec.kulakBuyuk = true;
        kSec.xKayma = -14;
        elEkle(aksesuar, 'path', { d: 'M 154 64 Q 166 78 154 92', fill: 'none', stroke: '#2563EB', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 168 54 Q 184 78 168 102', fill: 'none', stroke: '#3B82F6', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        break;
      case 'kitap_bakis':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'rect', { x: 134, y: 76, width: 30, height: 44, rx: 3, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 164, y: 76, width: 30, height: 44, rx: 3, fill: '#EFF6FF', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      case 'kalp_kirma':
        kSec.ifade = 'uzgun';
        kSec.xKayma = -22;
        onKatman.push(...kalpCiz(164, 78, 48, '#EF4444', true, false));
        break;
      case 'kurek_dalga':
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 72 86 L 148 86 L 136 112 L 84 112 Z', fill: '#B45309', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'line', { x1: 96, y1: 86, x2: 74, y2: 126, stroke: '#F59E0B', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 124, y1: 86, x2: 146, y2: 126, stroke: '#F59E0B', 'stroke-width': 4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'path', { d: 'M 22 124 Q 66 112 110 124 Q 154 136 198 124', fill: 'none', stroke: '#0284C7', 'stroke-width': 4 });
        break;
      case 'eski_pabuc':
        kSec.gizle = true;
        elEkle(aksesuar, 'path', { d: 'M 70 84 L 112 84 L 122 104 L 154 106 C 166 108 166 126 152 126 L 68 126 Z', fill: '#92400E', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'rect', { x: 86, y: 98, width: 18, height: 14, rx: 2, fill: '#FDE68A', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
      case 'hayal_kupa':
        kSec.ifade = 'mutlu';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'path', { d: 'M 146 50 H 186 L 178 86 Q 166 96 154 86 Z', fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 2 });
        elEkle(aksesuar, 'rect', { x: 162, y: 90, width: 8, height: 20, fill: '#CA8A04' });
        elEkle(aksesuar, 'rect', { x: 150, y: 110, width: 32, height: 9, rx: 3, fill: '#854D0E' });
        break;
      case 'kibir_bulut':
        kSec.ifade = 'kibir';
        kSec.burunBuyuk = true;
        kSec.xKayma = -14;
        elEkle(aksesuar, 'path', { d: 'M 144 42 C 144 30 166 28 172 36 C 182 36 184 48 172 50 H 146 C 138 50 138 42 144 42 Z', fill: '#E0F2FE', stroke: '#60A5FA', 'stroke-width': 1.8 });
        break;
      case 'kalabalik':
        kSec.gizle = true;
        [52, 82, 110, 138, 168].forEach((hx, i) => {
          elEkle(aksesuar, 'circle', { cx: hx, cy: i % 2 === 0 ? 84 : 102, r: 16, fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
          elEkle(aksesuar, 'path', { d: `M ${hx - 16} ${i % 2 === 0 ? 80 : 98} A 16 16 0 0 1 ${hx + 16} ${i % 2 === 0 ? 80 : 98} Z`, fill: i % 2 === 0 ? '#3B82F6' : '#EC4899' });
        });
        break;
      case 'telas_kagit':
        kSec.ifade = 'saskin';
        kSec.terDamla = true;
        elEkle(aksesuar, 'rect', { x: 30, y: 46, width: 26, height: 32, rx: 3, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.8, transform: 'rotate(-18 43 62)' });
        elEkle(aksesuar, 'rect', { x: 164, y: 42, width: 26, height: 32, rx: 3, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 1.8, transform: 'rotate(20 177 58)' });
        break;
      case 'kaybolma_orman':
        kSec.ifade = 'saskin';
        kSec.xKayma = -26;
        elEkle(aksesuar, 'rect', { x: 160, y: 52, width: 8, height: 82, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '134,60 164,60 164,74 134,74 126,67', fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.6 });
        elEkle(aksesuar, 'polygon', { points: '164,78 194,78 202,85 194,92 164,92', fill: '#38BDF8', stroke: '#0F172A', 'stroke-width': 1.6 });
        break;
      case 'kazan_kafa':
        kSec.ifade = 'ofke';
        kSec.kafaKazan = true;
        kSec.yKayma = 8;
        break;
      case 'acikma_zil':
        kSec.ifade = 'uzgun';
        kSec.yKayma = -8;
        onKatman.push(...zilCiz(110, 126, 0.9, 0));
        break;
      case 'pencere_bekleme':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'rect', { x: 138, y: 38, width: 58, height: 70, rx: 6, fill: '#BAE6FD', stroke: '#78350F', 'stroke-width': 3.5 });
        elEkle(aksesuar, 'line', { x1: 167, y1: 38, x2: 167, y2: 108, stroke: '#78350F', 'stroke-width': 2.5 });
        elEkle(aksesuar, 'line', { x1: 138, y1: 73, x2: 196, y2: 73, stroke: '#78350F', 'stroke-width': 2.5 });
        break;
      case 'saskinlik_unlem':
        kSec.ifade = 'saskin';
        elEkle(aksesuar, 'text', { x: 40, y: 60, 'font-size': 32, 'font-weight': 900, fill: '#EF4444', 'text-anchor': 'middle' }, '!');
        elEkle(aksesuar, 'text', { x: 180, y: 60, 'font-size': 30, 'font-weight': 900, fill: '#F59E0B', 'text-anchor': 'middle' }, '?');
        break;
      case 'tembel_koltuk':
        kSec.ifade = 'mutlu';
        kSec.olcek = 0.85;
        elEkle(aksesuar, 'rect', { x: 46, y: 78, width: 128, height: 58, rx: 14, fill: '#A78BFA', stroke: '#0F172A', 'stroke-width': 2.2 });
        elEkle(aksesuar, 'text', { x: 176, y: 46, 'font-size': 16, 'font-weight': 800, fill: '#64748B' }, 'Zzz');
        break;
      case 'ates_puskurme':
        kSec.ifade = 'ofke';
        kSec.atesNefes = true;
        kSec.xKayma = -24;
        elEkle(onKatman, 'path', { d: 'M 94 94 Q 134 62 184 80 Q 158 98 188 106 Q 140 120 94 94 Z', fill: '#F97316', stroke: '#DC2626', 'stroke-width': 2 });
        break;
      case 'titiz_buyutec':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'circle', { cx: 164, cy: 66, r: 20, fill: '#E0F2FE', stroke: '#0284C7', 'stroke-width': 3 });
        elEkle(aksesuar, 'line', { x1: 178, y1: 82, x2: 196, y2: 102, stroke: '#0F172A', 'stroke-width': 5, 'stroke-linecap': 'round' });
        break;
      case 'el_ustunde':
        kSec.ifade = 'mutlu';
        kSec.olcek = 0.86;
        kSec.yKayma = -12;
        elEkle(onKatman, 'path', { d: 'M 42 122 C 62 112 90 124 110 124 C 130 124 158 112 178 122 L 172 138 H 48 Z', fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2.2 });
        break;
      case 'firtina_uzuntu':
        kSec.ifade = 'uzgun';
        elEkle(aksesuar, 'path', { d: 'M 32 46 C 32 34 56 30 62 40 C 74 40 76 54 62 56 H 36 C 24 56 24 46 32 46 Z', fill: '#64748B', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '48,56 42,72 52,72 46,88 60,68 50,68', fill: '#FACC15', stroke: '#CA8A04', 'stroke-width': 1.2 });
        break;
      case 'mahcup_kedi':
        kSec.ifade = 'mahcup';
        kSec.xKayma = 18;
        elEkle(aksesuar, 'circle', { cx: 52, cy: 112, r: 16, fill: '#FDBA74', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'polygon', { points: '38,100 42,84 50,96', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 1.8 });
        elEkle(aksesuar, 'polygon', { points: '54,96 62,84 66,100', fill: '#FB923C', stroke: '#0F172A', 'stroke-width': 1.8 });
        break;
      case 'istah_yemek':
        kSec.ifade = 'mutlu';
        kSec.agizSu = true;
        kSec.xKayma = -24;
        elEkle(aksesuar, 'ellipse', { cx: 164, cy: 110, rx: 32, ry: 10, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 140 106 C 140 82, 188 82, 188 106 Z', fill: '#F59E0B', stroke: '#78350F', 'stroke-width': 2 });
        break;
      case 'hazirlik_kol':
        kSec.ifade = 'mutlu';
        kSec.kolSivama = true;
        break;
      case 'basari_alkis':
        kSec.ifade = 'mutlu';
        kSec.gogusKabarik = true;
        aksesuar.push(yildizCiz(42, 46, 9, '#FACC15'), yildizCiz(178, 46, 9, '#FACC15'));
        break;
      case 'yardim_el':
        kSec.ifade = 'mutlu';
        elEkle(aksesuar, 'path', { d: 'M 22 104 L 58 104 L 72 96 L 66 116 L 22 116 Z', fill: '#FDE6C4', stroke: '#0F172A', 'stroke-width': 2 });
        elEkle(aksesuar, 'path', { d: 'M 198 104 L 162 104 L 148 96 L 154 116 L 198 116 Z', fill: '#FBD3A4', stroke: '#0F172A', 'stroke-width': 2 });
        break;
      case 'zaman_saat':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'circle', { cx: 168, cy: 76, r: 26, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 2.5 });
        elEkle(aksesuar, 'line', { x1: 168, y1: 76, x2: 168, y2: 58, stroke: '#0F172A', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
        elEkle(aksesuar, 'line', { x1: 168, y1: 76, x2: 182, y2: 76, stroke: '#EF4444', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
        break;
      case 'dostluk_kopru':
        kSec.ifade = 'mutlu';
        aksesuar.push(...kalpCiz(44, 46, 18, '#F43F5E'), ...kalpCiz(176, 46, 18, '#F43F5E'));
        elEkle(aksesuar, 'path', { d: 'M 36 132 Q 110 106 184 132', fill: 'none', stroke: '#D97706', 'stroke-width': 6, 'stroke-linecap': 'round' });
        break;
      case 'para_terazi':
        kSec.ifade = 'dikkat';
        kSec.xKayma = -24;
        elEkle(aksesuar, 'line', { x1: 164, y1: 54, x2: 164, y2: 126, stroke: '#0F172A', 'stroke-width': 2.8 });
        elEkle(aksesuar, 'line', { x1: 132, y1: 66, x2: 196, y2: 66, stroke: '#0F172A', 'stroke-width': 2.8 });
        elEkle(aksesuar, 'ellipse', { cx: 132, cy: 96, rx: 12, ry: 4, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.5 });
        elEkle(aksesuar, 'ellipse', { cx: 196, cy: 96, rx: 12, ry: 4, fill: '#FACC15', stroke: '#0F172A', 'stroke-width': 1.5 });
        break;
    }
  }

  return [...zemin, ...aksesuar, ...karakterCiz(karakter, kSec), ...onKatman];
}

function xmlKacis(metin: string): string {
  return metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sahneSvgMetniGetir(
  sahne: SahneTipi,
  karakter: 'kiz' | 'erkek' | 'nesne',
  deyim?: string,
  anlam?: string
): string {
  const elemanlar = sahneElemanlariUret(sahne, karakter, deyim, anlam);
  const icerik = elemanlar
    .map((el) => {
      const attrs = Object.entries(el.attrs)
        .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
        .join(' ');
      if (el.tag === 'text') {
        return `<text ${attrs}>${xmlKacis(el.text ?? '')}</text>`;
      }
      return `<${el.tag} ${attrs} />`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 156">${icerik}</svg>`;
}
