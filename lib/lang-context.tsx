'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SCAM_CATEGORY_LABEL, SCAM_CATEGORY_LABEL_EN,
  REPORT_TYPE_LABEL, REPORT_TYPE_LABEL_EN,
  type ScamCategory, type ReportType
} from './types';

export type Lang = 'th' | 'en';

const T = {
  th: {
    // ── nav / layout ──────────────────────────────────────────────────────────
    search: 'ค้นหา',
    reportScammer: 'แจ้ง scammer',
    tagline: 'ค้นหาก่อนโอน/รับสาย',
    disclaimer:
      '⚠️ ข้อมูลในระบบเป็นการรายงานจากผู้ใช้ทั่วไปและอาจมีความคลาดเคลื่อน ScammerDB ไม่รับรองความถูกต้อง และไม่ใช่หลักฐานทางกฎหมาย หากตกเป็นเหยื่อ โปรดแจ้งความที่',
    disclaimerSuffix: 'หรือ Hotline 1441',
    // ── home ─────────────────────────────────────────────────────────────────
    homeTitle: 'ค้นหาก่อนโอน · ค้นหาก่อนรับสาย',
    homeSubtitle: 'ตรวจสอบเบอร์โทร เลขบัญชี Line ID Facebook หรือลิงก์ จากฐานข้อมูล community',
    checking: 'กำลังตรวจสอบและให้ AI วิเคราะห์ความเสี่ยง...',
    addReport: '+ เพิ่มรายงาน scammer รายนี้',
    featureSearchTitle: 'ค้นหาก่อนโอน',
    featureSearchText: 'ค้นหาเบอร์/บัญชี/ลิงก์ ก่อนทำธุรกรรมทุกครั้ง พร้อมคะแนนความเสี่ยง 0-100',
    featureReportTitle: 'แจ้ง scammer',
    featureReportText: 'ช่วยให้คนอื่นไม่ตกเป็นเหยื่อ AI ช่วยจัดประเภทอัตโนมัติ และร่างบันทึกแจ้งความให้ทันที',
    // ── search box ───────────────────────────────────────────────────────────
    autoDetect: '🔍 ตรวจอัตโนมัติ',
    searchPlaceholder: 'พิมพ์เบอร์โทร เลขบัญชี Line ID หรือลิงก์...',
    searchBtn: 'ค้นหา',
    searchingBtn: 'กำลังค้นหา...',
    searchHint: 'ระบบจะพยายามจับประเภทอัตโนมัติ หรือเลือกประเภทเองได้ที่กล่องด้านซ้าย',
    // ── result card ──────────────────────────────────────────────────────────
    verifiedBy: '✓ ยืนยันโดยทีมงาน',
    reportCount: 'จำนวนรายงาน:',
    reportCountSuffix: 'ครั้ง',
    latest: 'ล่าสุด:',
    riskScore: 'คะแนนความเสี่ยง',
    aiSummary: '🤖 สรุปจาก AI',
    reportTimeline: '📜 ไทม์ไลน์การรายงาน',
    verifiedBadge: '✓ ยืนยันแล้ว',
    noReports: 'ℹ️ ยังไม่มีรายงานในระบบ ไม่ได้แปลว่าปลอดภัย โปรดใช้วิจารณญาณก่อนโอนเงินหรือให้ข้อมูลส่วนตัว',
    safeBrowsingUnsafe: (threats: string) => `⚠️ ลิงก์นี้ถูกตั้งเป็นอันตราย (${threats})`,
    safeBrowsingSafe: '✓ Google ยังไม่พบว่าลิงก์นี้เป็นอันตราย',
    // ── police report ────────────────────────────────────────────────────────
    policeReportTitle: '📋 ร่างบันทึกแจ้งความด้วย AI',
    policeReportDesc:
      'AI จะร่างบันทึกแจ้งความเป็นภาษาทางการ พร้อมรายการหลักฐานและขั้นตอนการแจ้งความ ทั้งช่องทาง online (thaipoliceonline.com), hotline 1441, และเบอร์อายัดบัญชีของธนาคารหลัก',
    generateReport: 'สร้างร่างบันทึกแจ้งความ',
    generating: 'AI กำลังร่างบันทึกแจ้งความ (ใช้เวลาราว 10-20 วินาที)...',
    draftTitle: '📋 ร่างบันทึกแจ้งความ',
    copy: 'คัดลอก',
    downloadPDF: 'ดาวน์โหลด PDF',
    draftDisclaimer: '⚠️ นี่คือร่างเริ่มต้นจาก AI — โปรดทบทวนและปรับให้ตรงกับข้อเท็จจริงก่อนยื่นต่อพนักงานสอบสวน',
    evidenceTitle: '📎 หลักฐานที่ควรเตรียม',
    stepsTitle: '🗺️ ขั้นตอนการแจ้งความ',
    hotlinesTitle: '📞 ช่องทางสำคัญ',
    bankHotlines: '🏦 เบอร์อายัดบัญชีฉุกเฉิน — ธนาคารหลัก',
    retryBtn: 'ลองใหม่',
    copySuccess: 'คัดลอกร่างบันทึกแจ้งความแล้ว — สามารถนำไปวางในเอกสาร Word/Google Docs ได้',
    openWebsite: 'เปิดเว็บ',
    // ── report page ──────────────────────────────────────────────────────────
    reportPageTitle: 'แจ้ง scammer',
    reportPageDesc:
      'ช่วยกันให้คนอื่นไม่ตกเป็นเหยื่อ ทุกการรายงานจะถูก AI จัดประเภท และคุณจะได้รับ "ร่างบันทึกแจ้งความ" สำหรับใช้ดำเนินคดีต่อไป',
    back: '← กลับ',
    fieldType: 'ประเภทช่องทาง *',
    fieldValue: 'ค่า / ID ของมิจฉาชีพ *',
    fieldValueHint: 'เช่น 081-234-5678, 123-4-56789-0, @scammer, fb.com/xxxx, https://...',
    fieldDesc: 'รายละเอียดเหตุการณ์ *',
    fieldDescHint: 'เกิดอะไรขึ้น เสียหายอย่างไร พฤติกรรมที่พบ ฯลฯ',
    fieldCategory: 'ประเภท scam (ไม่จำเป็น – AI จะระบุให้)',
    aiAutoCategory: '🤖 ให้ AI จัดประเภทอัตโนมัติ',
    fieldEvidence: 'หลักฐาน (ไม่บังคับ — รูปภาพ ≤ 5MB)',
    fieldReporterName: 'ชื่อผู้แจ้ง (สำหรับร่างบันทึกแจ้งความ)',
    reporterPlaceholder: 'นาย/นาง... (ไม่บันทึกในระบบ)',
    fieldDamage: 'มูลค่าความเสียหาย (บาท)',
    damagePlaceholder: 'เช่น 25,000',
    descMinError: 'โปรดบรรยายเหตุการณ์อย่างน้อย 10 ตัวอักษร',
    submitBtn: 'ส่งรายงาน + สร้างร่างแจ้งความ',
    submittingBtn: 'กำลังส่งและให้ AI วิเคราะห์...',
    duplicateTitle: '⚠️ พบรายงานซ้ำ',
    savedTitle: '✅ บันทึกรายงานแล้ว',
    duplicateDesc:
      'มีรายงานคล้ายกันใน 24 ชั่วโมงล่าสุดแล้ว ระบบไม่บันทึกซ้ำเพื่อป้องกัน spam แต่ยังสามารถใช้ AI ร่างบันทึกแจ้งความได้',
    savedDesc: 'ขอบคุณที่ช่วยกันแจ้ง scam คนอื่นจะเห็นรายงานของคุณเมื่อค้นหาเป้าหมายนี้',
    aiCategory: '🤖 AI จัดประเภท:',
    loadingPage: 'กำลังโหลด...',
    // ── labels ───────────────────────────────────────────────────────────────
    categoryLabel: SCAM_CATEGORY_LABEL as Record<ScamCategory, string>,
    typeLabel: REPORT_TYPE_LABEL as Record<ReportType, string>,
  },
  en: {
    // ── nav / layout ──────────────────────────────────────────────────────────
    search: 'Search',
    reportScammer: 'Report Scammer',
    tagline: 'Check Before You Transfer',
    disclaimer:
      '⚠️ Data in this system is reported by community members and may be inaccurate. ScammerDB does not guarantee accuracy and this is not legal evidence. If you are a victim, please file a report at',
    disclaimerSuffix: 'or Hotline 1441',
    // ── home ─────────────────────────────────────────────────────────────────
    homeTitle: 'Check Before You Transfer · Check Before You Answer',
    homeSubtitle:
      'Look up phone numbers, bank accounts, Line IDs, Facebook profiles, or links in our community database',
    checking: 'Checking and analyzing risk with AI...',
    addReport: '+ Report this scammer',
    featureSearchTitle: 'Check Before Transferring',
    featureSearchText: 'Search numbers, accounts, and links before every transaction. Comes with a 0–100 risk score.',
    featureReportTitle: 'Report a Scammer',
    featureReportText:
      "Help others avoid being victimized. AI auto-classifies your report and drafts a police report immediately.",
    // ── search box ───────────────────────────────────────────────────────────
    autoDetect: '🔍 Auto-detect',
    searchPlaceholder: 'Enter phone, account, Line ID, or link...',
    searchBtn: 'Search',
    searchingBtn: 'Searching...',
    searchHint: 'The system will try to auto-detect the type, or you can select it manually on the left.',
    // ── result card ──────────────────────────────────────────────────────────
    verifiedBy: '✓ Verified by team',
    reportCount: 'Reports:',
    reportCountSuffix: 'time(s)',
    latest: 'Latest:',
    riskScore: 'Risk Score',
    aiSummary: '🤖 AI Summary',
    reportTimeline: '📜 Report Timeline',
    verifiedBadge: '✓ Verified',
    noReports:
      'ℹ️ No reports found in the database. This does not mean it is safe — please exercise caution before transferring money or sharing personal information.',
    safeBrowsingUnsafe: (threats: string) => `⚠️ This link is flagged as dangerous (${threats})`,
    safeBrowsingSafe: '✓ Google has not flagged this link as dangerous',
    // ── police report ────────────────────────────────────────────────────────
    policeReportTitle: '📋 Draft Police Report with AI',
    policeReportDesc:
      'AI will draft a formal police report, along with an evidence checklist and filing steps — including thaipoliceonline.com, hotline 1441, and bank freeze hotlines.',
    generateReport: 'Generate Police Report Draft',
    generating: 'AI is drafting the report (takes ~10–20 seconds)...',
    draftTitle: '📋 Police Report Draft',
    copy: 'Copy',
    downloadPDF: 'Download PDF',
    draftDisclaimer:
      '⚠️ This is an AI-generated draft — please review and adjust to match the facts before submitting to an officer.',
    evidenceTitle: '📎 Evidence to Prepare',
    stepsTitle: '🗺️ How to File a Report',
    hotlinesTitle: '📞 Important Contacts',
    bankHotlines: '🏦 Emergency Freeze Hotlines — Major Banks',
    retryBtn: 'Try Again',
    copySuccess: 'Draft copied — you can paste it into Word or Google Docs.',
    openWebsite: 'Open Website',
    // ── report page ──────────────────────────────────────────────────────────
    reportPageTitle: 'Report a Scammer',
    reportPageDesc:
      "Help protect others from becoming victims. Every report is AI-classified, and you'll receive a police report draft you can use to file a case.",
    back: '← Back',
    fieldType: 'Channel Type *',
    fieldValue: "Scammer's Value / ID *",
    fieldValueHint: 'e.g. 081-234-5678, 123-4-56789-0, @scammer, fb.com/xxxx, https://...',
    fieldDesc: 'Incident Description *',
    fieldDescHint: 'What happened, how you were harmed, behaviors observed, etc.',
    fieldCategory: 'Scam Type (optional – AI will classify)',
    aiAutoCategory: '🤖 Let AI classify automatically',
    fieldEvidence: 'Evidence (optional — image ≤ 5MB)',
    fieldReporterName: 'Reporter Name (for police report draft)',
    reporterPlaceholder: 'Mr./Ms. ... (not stored in system)',
    fieldDamage: 'Damage Amount (THB)',
    damagePlaceholder: 'e.g. 25,000',
    descMinError: 'Please describe the incident in at least 10 characters.',
    submitBtn: 'Submit Report + Generate Draft',
    submittingBtn: 'Submitting and analyzing with AI...',
    duplicateTitle: '⚠️ Duplicate Report Found',
    savedTitle: '✅ Report Saved',
    duplicateDesc:
      'A similar report already exists in the last 24 hours. The system skipped the duplicate to prevent spam, but you can still generate a police report draft.',
    savedDesc: 'Thank you for reporting. Others will see your report when they search for this target.',
    aiCategory: '🤖 AI classified as:',
    loadingPage: 'Loading...',
    // ── labels ───────────────────────────────────────────────────────────────
    categoryLabel: SCAM_CATEGORY_LABEL_EN as Record<ScamCategory, string>,
    typeLabel: REPORT_TYPE_LABEL_EN as Record<ReportType, string>,
  },
} as const;

export type Translations = typeof T.th;

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
}

const LangContext = createContext<LangContextValue>({
  lang: 'th',
  setLang: () => {},
  t: T.th,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('th');

  useEffect(() => {
    const saved = localStorage.getItem('lang') as Lang | null;
    if (saved === 'en' || saved === 'th') setLangState(saved);
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    localStorage.setItem('lang', l);
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: T[lang] as unknown as Translations }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
