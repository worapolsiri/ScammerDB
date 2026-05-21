export type ReportType = 'phone' | 'bank_account' | 'line_id' | 'facebook' | 'url' | 'other';

export type ScamCategory =
  | 'call_center'
  | 'fake_slip'
  | 'online_job'
  | 'fake_investment'
  | 'romance'
  | 'phishing'
  | 'other';

export const SCAM_CATEGORY_LABEL: Record<ScamCategory, string> = {
  call_center:     'Call Center หลอกลวง',
  fake_slip:       'Slip โอนเงินปลอม',
  online_job:      'งานออนไลน์หลอกลวง',
  fake_investment: 'ลงทุนปลอม (crypto/forex)',
  romance:         'Romance Scam',
  phishing:        'Phishing Link',
  other:           'อื่นๆ'
};

export const SCAM_CATEGORY_LABEL_EN: Record<ScamCategory, string> = {
  call_center:     'Call Center Fraud',
  fake_slip:       'Fake Transfer Slip',
  online_job:      'Fake Online Job',
  fake_investment: 'Fake Investment (crypto/forex)',
  romance:         'Romance Scam',
  phishing:        'Phishing Link',
  other:           'Other'
};

export const REPORT_TYPE_LABEL: Record<ReportType, string> = {
  phone:        'เบอร์โทรศัพท์',
  bank_account: 'บัญชีธนาคาร',
  line_id:      'Line ID',
  facebook:     'Facebook',
  url:          'URL / ลิงก์',
  other:        'อื่นๆ'
};

export const REPORT_TYPE_LABEL_EN: Record<ReportType, string> = {
  phone:        'Phone Number',
  bank_account: 'Bank Account',
  line_id:      'Line ID',
  facebook:     'Facebook',
  url:          'URL / Link',
  other:        'Other'
};

export interface Report {
  id: string;
  type: ReportType;
  value: string;
  description: string | null;
  scam_category: ScamCategory;
  risk_score: number;
  evidence_url: string | null;
  verified: boolean;
  created_at: string;
}

export interface SearchResult {
  type: ReportType;
  value: string;
  report_count: number;
  risk_score: number;
  dominant_category: ScamCategory;
  verified: boolean;
  first_reported_at: string;
  last_reported_at: string;
  reports: Report[];
  ai_summary: string;
  safe_browsing?: SafeBrowsingResult | null;
}

export interface SafeBrowsingResult {
  unsafe: boolean;
  threats: string[];
}
