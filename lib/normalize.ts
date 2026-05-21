import type { ReportType } from './types';

export function normalizeValue(type: ReportType, raw: string): string {
  const trimmed = raw.trim();
  switch (type) {
    case 'phone':
      return trimmed.replace(/[\s\-().]/g, '').toLowerCase();
    case 'bank_account':
      return trimmed.replace(/[\s\-]/g, '').toLowerCase();
    case 'line_id':
      return trimmed.replace(/^@/, '').toLowerCase();
    case 'facebook':
      return trimmed
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/$/, '')
        .toLowerCase();
    case 'url':
      return trimmed.toLowerCase();
    default:
      return trimmed.toLowerCase();
  }
}

export function detectType(input: string): ReportType {
  const s = input.trim();
  if (/^https?:\/\//i.test(s)) {
    if (/facebook\.com|fb\.com/i.test(s)) return 'facebook';
    return 'url';
  }
  if (/^@?[a-z0-9_.-]{3,}$/i.test(s) && /[a-z_]/i.test(s) && !/^\d+$/.test(s)) {
    if (s.startsWith('@')) return 'line_id';
  }
  const digits = s.replace(/\D/g, '');
  if (digits.length >= 9 && digits.length <= 11) return 'phone';
  if (digits.length >= 10 && digits.length <= 15) return 'bank_account';
  return 'other';
}
