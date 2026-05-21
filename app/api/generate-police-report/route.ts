import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generatePoliceReport } from '@/lib/claude';
import { BANK_HOTLINES, SUPPORT_HOTLINES } from '@/lib/bank-hotlines';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Body = z.object({
  type: z.enum(['phone', 'bank_account', 'line_id', 'facebook', 'url', 'other']),
  value: z.string().min(2).max(500),
  description: z.string().min(10).max(4000),
  category: z.enum([
    'call_center', 'fake_slip', 'online_job', 'fake_investment',
    'romance', 'phishing', 'other'
  ]),
  reporter_name: z.string().max(200).optional(),
  damage_amount: z.string().max(200).optional()
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  try {
    const result = await generatePoliceReport({
      type: parsed.data.type,
      value: parsed.data.value,
      description: parsed.data.description,
      category: parsed.data.category,
      reporterName: parsed.data.reporter_name,
      damageAmount: parsed.data.damage_amount
    });

    return NextResponse.json({
      ...result,
      hotlines: {
        banks: BANK_HOTLINES,
        support: SUPPORT_HOTLINES
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'failed' }, { status: 500 });
  }
}
