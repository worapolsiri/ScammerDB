'use client';

import { ScamCategory } from '@/lib/types';
import { useLang } from '@/lib/lang-context';

const COLORS: Record<ScamCategory, string> = {
  call_center:     'bg-red-100    text-red-800',
  fake_slip:       'bg-amber-100  text-amber-800',
  online_job:      'bg-purple-100 text-purple-800',
  fake_investment: 'bg-indigo-100 text-indigo-800',
  romance:         'bg-pink-100   text-pink-800',
  phishing:        'bg-rose-100   text-rose-800',
  other:           'bg-gray-100   text-gray-800'
};

export function CategoryBadge({ category }: { category: ScamCategory }) {
  const { t } = useLang();
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${COLORS[category]}`}>
      {t.categoryLabel[category]}
    </span>
  );
}
