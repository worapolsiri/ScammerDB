'use client';

import Link from 'next/link';
import { useLang } from '@/lib/lang-context';

export function Header() {
  const { lang, setLang, t } = useLang();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">🛡️</span>
          <span className="font-bold text-lg text-gray-900 group-hover:text-brand-600 transition">
            ScammerDB
          </span>
          <span className="hidden sm:inline text-xs text-gray-500">{t.tagline}</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3 text-sm">
          <Link href="/" className="px-3 py-1.5 rounded hover:bg-gray-100">{t.search}</Link>
          <Link
            href="/report"
            className="px-3 py-1.5 rounded bg-brand-600 text-white hover:bg-brand-700 transition"
          >
            {t.reportScammer}
          </Link>
          <button
            onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
            className="px-2.5 py-1 rounded border border-gray-300 text-xs font-medium hover:bg-gray-50 transition"
            aria-label="Toggle language"
          >
            {lang === 'th' ? 'EN' : 'TH'}
          </button>
        </nav>
      </div>
    </header>
  );
}
