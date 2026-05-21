import type { Report, ScamCategory } from './types';

// Severity weights per scam category (0-100 scale contribution)
const CATEGORY_SEVERITY: Record<ScamCategory, number> = {
  phishing:        95,
  call_center:     90,
  fake_investment: 88,
  fake_slip:       75,
  online_job:      80,
  romance:         78,
  other:           60
};

/**
 * Compute risk score 0–100 from a list of reports for the same target.
 *   - more reports → higher
 *   - recent reports → higher
 *   - severe categories → higher
 *   - verified reports → bonus
 */
export function computeRiskScore(reports: Report[]): number {
  if (reports.length === 0) return 0;

  const now = Date.now();
  const HALF_LIFE_DAYS = 60;

  let weightedSeverity = 0;
  let weightSum = 0;
  let verifiedCount = 0;

  for (const r of reports) {
    const ageDays = (now - new Date(r.created_at).getTime()) / 86_400_000;
    // exponential decay: weight halves every HALF_LIFE_DAYS
    const recencyWeight = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
    const severity = CATEGORY_SEVERITY[r.scam_category] ?? 60;
    weightedSeverity += severity * recencyWeight;
    weightSum += recencyWeight;
    if (r.verified) verifiedCount += 1;
  }

  const avgSeverity = weightSum > 0 ? weightedSeverity / weightSum : 60;

  // Count factor: diminishing returns. 1 report → 0, 10+ → ~1.0
  const countFactor = 1 - Math.exp(-reports.length / 4);

  // Verified bonus up to +10
  const verifiedBonus = Math.min(verifiedCount * 3, 10);

  // Base ~ severity, scaled by count factor, plus verified bonus
  let score = avgSeverity * (0.6 + 0.4 * countFactor) + verifiedBonus;

  // Ensure single report can still flag clear phishing as high
  if (reports.length === 1 && reports[0].scam_category === 'phishing') {
    score = Math.max(score, 75);
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function riskBand(score: number, lang: 'th' | 'en' = 'th'): { label: string; color: string } {
  const L = lang === 'en'
    ? { vhigh: 'Very High Risk', high: 'High Risk', sus: 'Suspicious', low: 'Low Risk', none: 'No Reports' }
    : { vhigh: 'อันตรายสูงมาก', high: 'อันตรายสูง', sus: 'น่าสงสัย', low: 'ความเสี่ยงต่ำ', none: 'ยังไม่มีรายงาน' };
  if (score >= 80) return { label: L.vhigh, color: 'bg-red-600 text-white' };
  if (score >= 60) return { label: L.high,  color: 'bg-orange-500 text-white' };
  if (score >= 40) return { label: L.sus,   color: 'bg-yellow-400 text-gray-900' };
  if (score > 0)   return { label: L.low,   color: 'bg-blue-500 text-white' };
  return { label: L.none, color: 'bg-gray-300 text-gray-800' };
}
