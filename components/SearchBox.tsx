'use client';

import { useState } from 'react';
import { ReportType } from '@/lib/types';
import { detectType } from '@/lib/normalize';
import { useLang } from '@/lib/lang-context';

interface Props {
  onSearch: (q: string, type: ReportType) => void;
  loading?: boolean;
  initialQ?: string;
}

export function SearchBox({ onSearch, loading, initialQ }: Props) {
  const { t } = useLang();
  const [q, setQ] = useState(initialQ ?? '');
  const [type, setType] = useState<ReportType | 'auto'>('auto');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    const finalType = type === 'auto' ? detectType(q) : type;
    onSearch(q.trim(), finalType);
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ReportType | 'auto')}
          className="px-3 py-3 rounded-lg border border-gray-300 bg-gray-50 text-sm focus:outline-none focus:border-brand-500 sm:w-44"
        >
          <option value="auto">{t.autoDetect}</option>
          {(Object.keys(t.typeLabel) as ReportType[]).map(k => (
            <option key={k} value={k}>{t.typeLabel[k]}</option>
          ))}
        </select>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-brand-500 text-base"
        />
        <button
          type="submit"
          disabled={loading || !q.trim()}
          className="px-6 py-3 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? t.searchingBtn : t.searchBtn}
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-3">{t.searchHint}</p>
    </form>
  );
}
