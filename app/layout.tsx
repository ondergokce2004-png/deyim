import type { Metadata } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Deyim Kartları Stüdyosu',
  description:
    '500 resimli Türkçe deyim kartı, A4 PDF indirme ve 20 soruluk puanlı deyim oyunu stüdyosu.',
  openGraph: {
    title: 'Deyim Kartları Stüdyosu',
    description:
      '500 resimli Türkçe deyim kartı, A4 PDF indirme ve 20 soruluk puanlı deyim oyunu stüdyosu.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Deyim Kartları Stüdyosu',
    description:
      '500 resimli Türkçe deyim kartı, A4 PDF indirme ve 20 soruluk puanlı deyim oyunu stüdyosu.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
