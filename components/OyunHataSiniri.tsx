'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface OyunHataSiniriProps {
  children: React.ReactNode;
}

interface OyunHataSiniriState {
  hataMesaji: string | null;
}

export default class OyunHataSiniri extends React.Component<
  OyunHataSiniriProps,
  OyunHataSiniriState
> {
  constructor(props: OyunHataSiniriProps) {
    super(props);
    this.state = { hataMesaji: null };
  }

  static getDerivedStateFromError(error: Error): OyunHataSiniriState {
    let mesaj = 'Oyun alanı yüklenirken beklenmeyen bir sorun oluştu.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('permission') || parsed.error.includes('PERMISSION_DENIED')) {
          mesaj =
            'Puan sıralaması veritabanına erişimde yetki doğrulaması gerekiyor. Lütfen yeniden deneyin.';
        } else if (parsed.error.includes('Quota exceeded')) {
          mesaj =
            'Günlük veritabanı kullanım kotası doldu. Kota gece yarısı (Pasifik saati) yenilenir.';
        }
      }
    } catch {
      if (error.message) mesaj = error.message;
    }
    return { hataMesaji: mesaj };
  }

  render() {
    if (this.state.hataMesaji) {
      return (
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-rose-200 bg-white p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
            Bir Sorun Oluştu
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{this.state.hataMesaji}</p>
          <button
            type="button"
            onClick={() => this.setState({ hataMesaji: null })}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
          >
            <RotateCcw className="h-4 w-4" />
            Yeniden Dene
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
