import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase';
import { normalizeValue } from '@/lib/normalize';
import { classifyScam } from '@/lib/claude';
import { computeRiskScore } from '@/lib/risk';
import { verifyTurnstile } from '@/lib/safe-browsing';
import type { Report, ScamCategory } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Body = z.object({
  type: z.enum(['phone', 'bank_account', 'line_id', 'facebook', 'url', 'other']),
  value: z.string().min(2).max(500),
  description: z.string().min(10).max(4000),
  evidence_url: z.string().url().optional().nullable(),
  category_override: z
    .enum([
      'call_center', 'fake_slip', 'online_job', 'fake_investment',
      'romance', 'phishing', 'other'
    ])
    .optional(),
  turnstile_token: z.string().optional()
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body', detail: parsed.error.format() }, { status: 400 });
  }

  // Anti-spam: Cloudflare Turnstile
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';
  const ok = await verifyTurnstile(parsed.data.turnstile_token, ip);
  if (!ok) {
    return NextResponse.json({ error: 'turnstile_failed' }, { status: 403 });
  }

  const { type, value, description, evidence_url, category_override } = parsed.data;
  const normalized = normalizeValue(type, value);

  // AI classification (unless user provided override)
  let scam_category: ScamCategory = category_override ?? 'other';
  let classify_reason = '';
  if (!category_override) {
    try {
      const r = await classifyScam({ type, value, description });
      scam_category = r.category;
      classify_reason = r.reason;
    } catch {
      scam_category = 'other';
    }
  }

  const supabase = supabaseAdmin();

  // Deduplication: find existing reports with the same (type, normalized value)
  // AND very similar description (within 24h). Update verified count instead of inserting.
  const { data: existing } = await supabase
    .from('reports')
    .select('*')
    .eq('type', type)
    .eq('value_normalized', normalized)
    .gte('created_at', new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .limit(20);

  const isNearDuplicate = (existing ?? []).some(
    (r: any) => similarity(r.description ?? '', description) > 0.85
  );

  const ipHash = ip
    ? crypto.createHash('sha256').update(ip + (process.env.IP_SALT ?? 'salt')).digest('hex')
    : null;

  let inserted: Report | null = null;
  if (!isNearDuplicate) {
    // Compute a provisional risk score using existing + this report
    const provisional: Report = {
      id: 'tmp',
      type,
      value,
      description,
      scam_category,
      risk_score: 0,
      evidence_url: evidence_url ?? null,
      verified: false,
      created_at: new Date().toISOString()
    };
    const allForScoring = [...((existing ?? []) as Report[]), provisional];
    const risk_score = computeRiskScore(allForScoring);

    const { data, error } = await supabase
      .from('reports')
      .insert({
        type,
        value,
        description,
        scam_category,
        risk_score,
        evidence_url: evidence_url ?? null,
        reporter_ip_hash: ipHash,
        verified: false
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    inserted = data as Report;
  }

  return NextResponse.json({
    ok: true,
    deduplicated: isNearDuplicate,
    report: inserted,
    classification: {
      category: scam_category,
      reason: classify_reason
    }
  });
}

// Cheap Jaccard-ish similarity over word sets — good enough for dedup heuristic.
function similarity(a: string, b: string): number {
  const tok = (s: string) => new Set(s.toLowerCase().split(/\s+/).filter(t => t.length > 2));
  const A = tok(a);
  const B = tok(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter += 1;
  return inter / (A.size + B.size - inter);
}
