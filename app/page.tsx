'use client';

import { useState } from 'react';
import { SearchBox } from '@/components/SearchBox';
import { ResultCard } from '@/components/ResultCard';
import { useLang } from '@/lib/lang-context';
import type { SearchResult, ReportType } from '@/lib/types';
import Link from 'next/link';

export default function HomePage() {
  const { t } = useLang();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  async function search(q: string, type: ReportType) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&type=${type}`);
      if (!res.ok) throw new Error(`เกิดข้อผิดพลาด (${res.status})`);
      const data = (await res.json()) as SearchResult;
      setResult(data);
    } catch (e: any) {
      setError(e?.message ?? 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          {t.homeTitle}
        </h1>
        <p className="text-gray-600 text-base sm:text-lg">
          {t.homeSubtitle}
        </p>
      </div>

      <SearchBox onSearch={search} loading={loading} />

      {loading && (
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 text-gray-600">
            <span className="w-5 h-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
            {t.checking}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
          {error}
        </div>
      )}

      {result && !loading && (
        <div className="mt-6 space-y-6">
          <ResultCard result={result} />
          <div className="text-center">
            <Link
              href={`/report?type=${result.type}&value=${encodeURIComponent(result.value)}`}
              className="inline-block px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition"
            >
              {t.addReport}
            </Link>
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          <FeatureCard icon="🔎" title={t.featureSearchTitle} text={t.featureSearchText} />
          <FeatureCard icon="📝" title={t.featureReportTitle} text={t.featureReportText} />
        </div>
      )}
    </div>
  );
}

function FeatureCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-semibold text-gray-900 mb-1">{title}</div>
      <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
    </div>
  );
}
