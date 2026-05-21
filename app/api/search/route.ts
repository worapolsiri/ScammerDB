import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { normalizeValue, detectType } from '@/lib/normalize';
import { computeRiskScore } from '@/lib/risk';
import { summarizeRisk } from '@/lib/claude';
import { checkUrlSafeBrowsing } from '@/lib/safe-browsing';
import type { Report, ReportType, SearchResult } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Q = z.object({
  q: z.string().min(2).max(500),
  type: z.enum(['phone', 'bank_account', 'line_id', 'facebook', 'url', 'other']).optional()
});

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parsed = Q.safeParse({
    q: url.searchParams.get('q') ?? '',
    type: url.searchParams.get('type') ?? undefined
  });
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_query' }, { status: 400 });
  }

  const type: ReportType = (parsed.data.type ?? detectType(parsed.data.q)) as ReportType;
  const normalized = normalizeValue(type, parsed.data.q);

  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('type', type)
    .eq('value_normalized', normalized)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const reports = (data ?? []) as Report[];
  const riskScore = computeRiskScore(reports);

  // For URLs, also run Safe Browsing in parallel with the summary
  const summaryPromise = summarizeRisk({
    type,
    value: parsed.data.q,
    reports,
    riskScore
  });

  const safePromise =
    type === 'url' ? checkUrlSafeBrowsing(parsed.data.q) : Promise.resolve(null);

  const [ai_summary, safe_browsing] = await Promise.all([
    summaryPromise.catch(() => 'ไม่สามารถสร้างสรุปได้ในขณะนี้'),
    safePromise
  ]);

  // If Safe Browsing flags the URL, bump risk to at least 85.
  const finalRisk = safe_browsing?.unsafe ? Math.max(riskScore, 85) : riskScore;

  const result: SearchResult = {
    type,
    value: parsed.data.q,
    report_count: reports.length,
    risk_score: finalRisk,
    dominant_category:
      reports.length > 0
        ? mostCommon(reports.map(r => r.scam_category))
        : 'other',
    verified: reports.some(r => r.verified),
    first_reported_at:
      reports.length > 0
        ? reports[reports.length - 1].created_at
        : new Date().toISOString(),
    last_reported_at:
      reports.length > 0 ? reports[0].created_at : new Date().toISOString(),
    reports,
    ai_summary,
    safe_browsing
  };

  return NextResponse.json(result);
}

function mostCommon<T extends string>(arr: T[]): T {
  const counts = new Map<T, number>();
  for (const v of arr) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: T = arr[0];
  let max = 0;
  for (const [k, v] of counts) {
    if (v > max) {
      max = v;
      best = k;
    }
  }
  return best;
}
