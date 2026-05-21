'use client';

import { useState } from 'react';
import { ScamCategory, ReportType } from '@/lib/types';
import { useLang } from '@/lib/lang-context';
import type { BankHotline } from '@/lib/bank-hotlines';

interface Props {
  type: ReportType;
  value: string;
  description: string;
  category: ScamCategory;
  reporterName: string;
  damageAmount: string;
}

interface ApiResponse {
  draft: string;
  evidence: string[];
  steps: string[];
  hotlines: {
    banks: BankHotline[];
    support: {
      police_online: { name: string; url?: string; phone: string };
      police_general: { name: string; phone: string };
      consumer: { name: string; phone: string };
      bot: { name: string; phone: string };
    };
  };
}

export function PoliceReportPanel(props: Props) {
  const { t } = useLang();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-police-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: props.type,
          value: props.value,
          description: props.description,
          category: props.category,
          reporter_name: props.reporterName,
          damage_amount: props.damageAmount
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? 'failed');
      setData(json as ApiResponse);
    } catch (e: any) {
      setError(e?.message ?? t.policeReportTitle);
    } finally {
      setLoading(false);
    }
  }

  async function downloadPDF() {
    if (!data) return;
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxWidth = pageWidth - margin * 2;

    doc.setFontSize(16);
    doc.text('Draft Police Report — ScammerDB', margin, margin);
    doc.setFontSize(10);
    doc.text(
      `Type: ${props.type} | Value: ${props.value} | Category: ${props.category}`,
      margin,
      margin + 18
    );

    let y = margin + 48;
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(data.draft, maxWidth);
    for (const line of lines) {
      if (y > 780) { doc.addPage(); y = margin; }
      doc.text(line, margin, y);
      y += 16;
    }

    if (data.evidence.length) {
      y += 12;
      if (y > 740) { doc.addPage(); y = margin; }
      doc.setFontSize(12);
      doc.text('Evidence checklist:', margin, y);
      y += 18;
      doc.setFontSize(10);
      for (const item of data.evidence) {
        const wrapped = doc.splitTextToSize(`• ${item}`, maxWidth);
        for (const l of wrapped) {
          if (y > 780) { doc.addPage(); y = margin; }
          doc.text(l, margin, y);
          y += 14;
        }
      }
    }

    if (data.steps.length) {
      y += 12;
      if (y > 740) { doc.addPage(); y = margin; }
      doc.setFontSize(12);
      doc.text('Steps to report:', margin, y);
      y += 18;
      doc.setFontSize(10);
      data.steps.forEach((s, i) => {
        const wrapped = doc.splitTextToSize(`${i + 1}. ${s}`, maxWidth);
        for (const l of wrapped) {
          if (y > 780) { doc.addPage(); y = margin; }
          doc.text(l, margin, y);
          y += 14;
        }
      });
    }

    doc.save(`police-report-${Date.now()}.pdf`);
  }

  async function copyDraft() {
    if (!data) return;
    await navigator.clipboard.writeText(data.draft);
    alert(t.copySuccess);
  }

  if (!data && !loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">{t.policeReportTitle}</h2>
        <p className="text-sm text-gray-600 mb-4">{t.policeReportDesc}</p>
        <button
          onClick={generate}
          className="px-5 py-2.5 rounded-lg bg-gray-900 text-white font-semibold hover:bg-gray-700 transition"
        >
          {t.generateReport}
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 text-gray-700">
          <span className="w-5 h-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
          {t.generating}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
        {error}
        <button onClick={generate} className="ml-2 underline">{t.retryBtn}</button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
          <h2 className="text-lg font-bold text-gray-900">{t.draftTitle}</h2>
          <div className="flex gap-2">
            <button
              onClick={copyDraft}
              className="px-3 py-1.5 rounded border border-gray-300 text-sm hover:bg-gray-50"
            >
              {t.copy}
            </button>
            <button
              onClick={downloadPDF}
              className="px-3 py-1.5 rounded bg-gray-900 text-white text-sm hover:bg-gray-700"
            >
              {t.downloadPDF}
            </button>
          </div>
        </div>
        <pre className="whitespace-pre-wrap leading-relaxed font-sans text-sm text-gray-900 bg-gray-50 rounded-lg p-4 border border-gray-200">
{data.draft}
        </pre>
        <p className="text-xs text-gray-500 mt-3">{t.draftDisclaimer}</p>
      </div>

      {data.evidence.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3">{t.evidenceTitle}</h2>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-800">
            {data.evidence.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {data.steps.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3">{t.stepsTitle}</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-800 leading-relaxed">
            {data.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">{t.hotlinesTitle}</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <Hotline
            name={data.hotlines.support.police_online.name}
            phone={data.hotlines.support.police_online.phone}
            url={data.hotlines.support.police_online.url}
            openLabel={t.openWebsite}
          />
          <Hotline name={data.hotlines.support.police_general.name} phone={data.hotlines.support.police_general.phone} openLabel={t.openWebsite} />
          <Hotline name={data.hotlines.support.consumer.name} phone={data.hotlines.support.consumer.phone} openLabel={t.openWebsite} />
          <Hotline name={data.hotlines.support.bot.name} phone={data.hotlines.support.bot.phone} openLabel={t.openWebsite} />
        </div>

        <h3 className="font-semibold text-gray-900 mt-5 mb-2">{t.bankHotlines}</h3>
        <div className="grid sm:grid-cols-2 gap-2 text-sm">
          {data.hotlines.banks.map((b) => (
            <div key={b.name} className="flex justify-between gap-2 bg-gray-50 rounded px-3 py-2 border border-gray-200">
              <span>{b.thaiName}</span>
              <a href={`tel:${b.hotline.replace(/[^0-9]/g, '')}`} className="font-semibold text-brand-700 hover:underline">
                {b.hotline}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hotline({ name, phone, url, openLabel }: { name: string; phone: string; url?: string; openLabel: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
      <div className="text-gray-700 text-xs">{name}</div>
      <div className="flex gap-3 mt-1">
        <a href={`tel:${phone.replace(/[^0-9]/g, '')}`} className="font-semibold text-brand-700 hover:underline">
          ☎ {phone}
        </a>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="text-blue-600 underline text-xs">
            {openLabel}
          </a>
        )}
      </div>
    </div>
  );
}
