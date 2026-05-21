'use client';

import { riskBand } from '@/lib/risk';
import { useLang } from '@/lib/lang-context';

export function RiskBadge({ score }: { score: number }) {
  const { lang, t } = useLang();
  const band = riskBand(score, lang);
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-semibold text-sm ${band.color}`}>
      <span>{t.riskScore}</span>
      <span className="text-lg font-bold tabular-nums">{score}</span>
      <span className="opacity-80">/ 100</span>
      <span className="ml-1">• {band.label}</span>
    </div>
  );
}
