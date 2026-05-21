'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ReportType, ScamCategory } from '@/lib/types';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { PoliceReportPanel } from '@/components/PoliceReportPanel';
import { useLang } from '@/lib/lang-context';

function ReportPageInner() {
  const { t } = useLang();
  const params = useSearchParams();
  const router = useRouter();

  const [type, setType] = useState<ReportType>((params.get('type') as ReportType) || 'phone');
  const [value, setValue] = useState(params.get('value') ?? '');
  const [description, setDescription] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<ScamCategory | ''>('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [reporterName, setReporterName] = useState('');
  const [damageAmount, setDamageAmount] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    deduplicated: boolean;
    category: ScamCategory;
    reason: string;
  } | null>(null);

  async function uploadEvidence(): Promise<string | null> {
    if (!evidenceFile) return null;
    const fd = new FormData();
    fd.append('file', evidenceFile);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (!res.ok) throw new Error('อัปโหลดหลักฐานล้มเหลว');
    const data = await res.json();
    return data.url as string;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (description.length < 10) {
      setError(t.descMinError);
      return;
    }
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const evidence_url = await uploadEvidence();
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          value,
          description,
          evidence_url,
          category_override: categoryOverride || undefined,
          turnstile_token: turnstileToken || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'ส่งรายงานล้มเหลว');
      setResult({
        deduplicated: Boolean(data.deduplicated),
        category: data.classification.category as ScamCategory,
        reason: data.classification.reason
      });
    } catch (e: any) {
      setError(e?.message ?? 'เกิดข้อผิดพลาด');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-600 hover:text-gray-900 mb-4"
      >
        {t.back}
      </button>
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        {t.reportPageTitle}
      </h1>
      <p className="text-gray-600 mb-6">{t.reportPageDesc}</p>

      {!result && (
        <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-5">
          <Field label={t.fieldType}>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ReportType)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50"
            >
              {(Object.keys(t.typeLabel) as ReportType[]).map((k) => (
                <option key={k} value={k}>{t.typeLabel[k]}</option>
              ))}
            </select>
          </Field>

          <Field label={t.fieldValue} hint={t.fieldValueHint}>
            <input
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300"
            />
          </Field>

          <Field label={t.fieldDesc} hint={t.fieldDescHint}>
            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 leading-relaxed"
            />
            <div className="text-right text-xs text-gray-500 mt-1">
              {description.length} / 4000
            </div>
          </Field>

          <Field label={t.fieldCategory}>
            <select
              value={categoryOverride}
              onChange={(e) => setCategoryOverride(e.target.value as ScamCategory | '')}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50"
            >
              <option value="">{t.aiAutoCategory}</option>
              {(Object.keys(t.categoryLabel) as ScamCategory[]).map((k) => (
                <option key={k} value={k}>{t.categoryLabel[k]}</option>
              ))}
            </select>
          </Field>

          <Field label={t.fieldEvidence}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)}
              className="text-sm"
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t.fieldReporterName}>
              <input
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300"
                placeholder={t.reporterPlaceholder}
              />
            </Field>
            <Field label={t.fieldDamage}>
              <input
                value={damageAmount}
                onChange={(e) => setDamageAmount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300"
                placeholder={t.damagePlaceholder}
              />
            </Field>
          </div>

          <div>
            <TurnstileWidget onToken={setTurnstileToken} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-5 py-3 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 transition disabled:opacity-50"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                {t.submittingBtn}
              </span>
            ) : t.submitBtn}
          </button>
        </form>
      )}

      {result && (
        <div className="space-y-6">
          <div className={`rounded-2xl border p-5 ${
            result.deduplicated
              ? 'bg-amber-50 border-amber-200'
              : 'bg-emerald-50 border-emerald-200'
          }`}>
            <h2 className="font-bold text-lg mb-1">
              {result.deduplicated ? t.duplicateTitle : t.savedTitle}
            </h2>
            <p className="text-sm text-gray-800">
              {result.deduplicated ? t.duplicateDesc : t.savedDesc}
            </p>
            <p className="text-sm text-gray-700 mt-2">
              <strong>{t.aiCategory}</strong> {t.categoryLabel[result.category]}
              {result.reason && <span className="text-gray-500"> — {result.reason}</span>}
            </p>
          </div>

          <PoliceReportPanel
            type={type}
            value={value}
            description={description}
            category={result.category}
            reporterName={reporterName}
            damageAmount={damageAmount}
          />
        </div>
      )}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm font-medium text-gray-900 mb-1">{label}</div>
      {hint && <div className="text-xs text-gray-500 mb-1.5">{hint}</div>}
      {children}
    </label>
  );
}

export default function ReportPage() {
  const { t } = useLang();
  return (
    <Suspense fallback={<div className="p-8 text-center">{t.loadingPage}</div>}>
      <ReportPageInner />
    </Suspense>
  );
}
