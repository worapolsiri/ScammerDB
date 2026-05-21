'use client';

import { SearchResult } from '@/lib/types';
import { RiskBadge } from './RiskBadge';
import { CategoryBadge } from './CategoryBadge';
import { useLang } from '@/lib/lang-context';

export function ResultCard({ result }: { result: SearchResult }) {
  const { lang, t } = useLang();
  const hasReports = result.report_count > 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs text-gray-500 mb-1">{t.typeLabel[result.type]}</div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900 break-all">
              {result.value}
            </div>
            {result.verified && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700 mt-1">
                {t.verifiedBy}
              </span>
            )}
          </div>
          <RiskBadge score={result.risk_score} />
        </div>

        <div className="flex flex-wrap gap-2 items-center text-sm">
          {hasReports && <CategoryBadge category={result.dominant_category} />}
          <span className="text-gray-600">
            {t.reportCount}&nbsp;
            <span className="font-semibold text-gray-900">{result.report_count}</span>{' '}
            {t.reportCountSuffix}
          </span>
          {hasReports && (
            <>
              <span className="text-gray-400">•</span>
              <span className="text-gray-600">
                {t.latest} {new Date(result.last_reported_at).toLocaleDateString(
                  lang === 'th' ? 'th-TH' : 'en-GB',
                  { year: 'numeric', month: 'short', day: 'numeric' }
                )}
              </span>
            </>
          )}
        </div>

        {result.safe_browsing && (
          <div className={`text-sm rounded-lg p-3 ${
            result.safe_browsing.unsafe
              ? 'bg-red-50 text-red-800 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <strong>Google Safe Browsing:&nbsp;</strong>
            {result.safe_browsing.unsafe
              ? t.safeBrowsingUnsafe(result.safe_browsing.threats.join(', '))
              : t.safeBrowsingSafe}
          </div>
        )}

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="text-xs text-gray-500 mb-1.5">{t.aiSummary}</div>
          <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">
            {result.ai_summary}
          </p>
        </div>

        {hasReports && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 mt-2">{t.reportTimeline}</h3>
            <ol className="relative border-l-2 border-gray-200 ml-2 space-y-3">
              {result.reports.map((r) => (
                <li key={r.id} className="ml-4 pl-2">
                  <div className="absolute -left-[7px] w-3 h-3 rounded-full bg-brand-500 mt-1.5" />
                  <div className="flex flex-wrap gap-2 items-center text-xs text-gray-500 mb-1">
                    <time>
                      {new Date(r.created_at).toLocaleString(
                        lang === 'th' ? 'th-TH' : 'en-GB',
                        { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                      )}
                    </time>
                    <CategoryBadge category={r.scam_category} />
                    {r.verified && <span className="text-emerald-700">{t.verifiedBadge}</span>}
                  </div>
                  <p className="text-sm text-gray-800 leading-relaxed">{r.description}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {!hasReports && (
          <div className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
            {t.noReports}
          </div>
        )}
      </div>
    </div>
  );
}
