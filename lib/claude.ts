import Anthropic from '@anthropic-ai/sdk';
import type { ScamCategory, ReportType, Report } from './types';
import { SCAM_CATEGORY_LABEL, REPORT_TYPE_LABEL } from './types';

const MODEL = 'claude-sonnet-4-6';

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('Missing ANTHROPIC_API_KEY');
  _client = new Anthropic({ apiKey });
  return _client;
}

/** Pull the first text block out of the model response */
function textOf(msg: Anthropic.Messages.Message): string {
  return msg.content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === 'text')
    .map(b => b.text)
    .join('\n')
    .trim();
}

const CATEGORY_LIST: ScamCategory[] = [
  'call_center', 'fake_slip', 'online_job', 'fake_investment', 'romance', 'phishing', 'other'
];

export async function classifyScam(opts: {
  type: ReportType;
  value: string;
  description: string;
}): Promise<{ category: ScamCategory; reason: string }> {
  const prompt = `คุณเป็น AI ที่ช่วยวิเคราะห์ประเภทของกลโกง (scam) ในประเทศไทย

ข้อมูลที่ผู้แจ้งให้:
- ประเภทช่องทาง: ${REPORT_TYPE_LABEL[opts.type]}
- ค่า/ID: ${opts.value}
- คำอธิบายเหตุการณ์: ${opts.description}

จงเลือก "ประเภทของ scam" ที่ตรงที่สุดเพียง 1 อย่าง จากรายการต่อไปนี้:
- call_center      (call center หลอกลวง อ้างเป็นเจ้าหน้าที่รัฐ ธนาคาร ฯลฯ)
- fake_slip        (สลิปโอนเงินปลอม / โอนแล้วไม่ส่งของ)
- online_job       (หลอกให้งานออนไลน์ กดไลก์ รีวิวสินค้า)
- fake_investment  (ชวนลงทุนปลอม เช่น crypto / forex / หุ้นต่างประเทศ)
- romance          (romance scam หลอกให้รัก/โอนเงิน)
- phishing         (ลิงก์ฟิชชิง เว็บปลอม หลอกเอา OTP / รหัสผ่าน)
- other            (อื่นๆ)

ตอบกลับเป็น JSON เท่านั้น ห้ามมีข้อความอื่น:
{"category": "<หนึ่งใน 7 ค่าด้านบน>", "reason": "<เหตุผลภาษาไทยสั้นๆ ไม่เกิน 1 ประโยค>"}`;

  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 300,
    temperature: 0,
    messages: [{ role: 'user', content: prompt }]
  });

  const raw = textOf(msg);
  // Robust JSON extract
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return { category: 'other', reason: 'AI ไม่สามารถระบุประเภทได้' };
  try {
    const parsed = JSON.parse(match[0]);
    const cat = CATEGORY_LIST.includes(parsed.category) ? parsed.category : 'other';
    return { category: cat as ScamCategory, reason: String(parsed.reason ?? '') };
  } catch {
    return { category: 'other', reason: 'AI ไม่สามารถระบุประเภทได้' };
  }
}

export async function summarizeRisk(opts: {
  type: ReportType;
  value: string;
  reports: Report[];
  riskScore: number;
}): Promise<string> {
  if (opts.reports.length === 0) {
    return `ยังไม่มีรายงานเกี่ยวกับ ${REPORT_TYPE_LABEL[opts.type]} "${opts.value}" ในระบบ ไม่ได้แปลว่าปลอดภัย โปรดตรวจสอบอย่างรอบคอบก่อนโอนเงินหรือให้ข้อมูลส่วนตัว`;
  }

  const condensed = opts.reports.slice(0, 10).map((r, i) => {
    const date = new Date(r.created_at).toLocaleDateString('th-TH');
    return `${i + 1}. [${date}] หมวด: ${SCAM_CATEGORY_LABEL[r.scam_category]} | ${r.description ?? '(ไม่มีคำอธิบาย)'}`;
  }).join('\n');

  const prompt = `คุณเป็นผู้ช่วยตรวจสอบ scam ในไทย เขียนสรุปภาษาไทยที่อ่านเข้าใจง่ายให้ประชาชนทั่วไป

เป้าหมายที่ผู้ใช้กำลังตรวจสอบ:
- ประเภท: ${REPORT_TYPE_LABEL[opts.type]}
- ค่า: ${opts.value}
- คะแนนความเสี่ยง: ${opts.riskScore}/100
- จำนวนรายงาน: ${opts.reports.length} ครั้ง

รายงานล่าสุด:
${condensed}

จงเขียนสรุป 2-4 ประโยคภาษาไทยที่:
1. บอกชัดว่าเสี่ยงระดับใด และเป็นรูปแบบ scam แบบไหน
2. เตือนสิ่งที่ควรระวัง / ห้ามทำ
3. ใช้คำสุภาพ ไม่ตัดสิน
ห้ามใส่ markdown หรือหัวข้อ ตอบเป็นข้อความปกติ`;

  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 600,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  });

  return textOf(msg) || 'ไม่สามารถสร้างสรุปได้ในขณะนี้';
}

export async function generatePoliceReport(opts: {
  type: ReportType;
  value: string;
  description: string;
  category: ScamCategory;
  reporterName?: string;
  damageAmount?: string;
}): Promise<{
  draft: string;
  evidence: string[];
  steps: string[];
}> {
  const reporter = opts.reporterName?.trim() || '(ชื่อ-นามสกุลผู้แจ้ง)';
  const damage = opts.damageAmount?.trim() || '(จำนวนเงิน/มูลค่าความเสียหาย)';

  const prompt = `คุณเป็นที่ปรึกษาด้านกฎหมายไทย ช่วยร่าง "บันทึกแจ้งความ" ต่อพนักงานสอบสวน

ข้อมูลคดี:
- ประเภทช่องทางที่มิจฉาชีพใช้: ${REPORT_TYPE_LABEL[opts.type]}
- ค่า/ID ของมิจฉาชีพ: ${opts.value}
- ประเภท scam: ${SCAM_CATEGORY_LABEL[opts.category]}
- รายละเอียดเหตุการณ์: ${opts.description}
- ชื่อผู้แจ้ง: ${reporter}
- มูลค่าความเสียหาย: ${damage}

จงตอบกลับเป็น JSON อย่างเดียว (ห้ามมีข้อความอื่น) ในรูปแบบ:
{
  "draft": "<ร่างบันทึกแจ้งความเป็นภาษาไทยทางการ ความยาว 250-400 คำ ใช้ภาษากฎหมายที่เหมาะสม อ้างกฎหมายที่เกี่ยวข้อง เช่น พระราชบัญญัติว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ พ.ศ. 2550 และฉบับแก้ไข, ประมวลกฎหมายอาญา มาตรา 341 (ฉ้อโกง), มาตรา 343 (ฉ้อโกงประชาชน), มาตรา 269 (ใช้เอกสารปลอม) ตามที่เกี่ยวข้องกับประเภท scam นี้ ขึ้นต้นด้วย 'ข้าพเจ้า ${reporter} ขอแจ้งความร้องทุกข์ต่อพนักงานสอบสวน...' และลงท้ายด้วย 'จึงเรียนมาเพื่อโปรดดำเนินการสืบสวนสอบสวนตามกฎหมายต่อไป' ใช้ \\n สำหรับขึ้นบรรทัดใหม่",
  "evidence": ["<หลักฐานที่ต้องเตรียม ข้อที่ 1>", "<ข้อที่ 2>", "..."],
  "steps": ["<ขั้นตอนการแจ้งความ ข้อที่ 1>", "<ข้อที่ 2>", "..."]
}

ใน evidence ให้ระบุหลักฐานเฉพาะที่เกี่ยวข้องกับ ${SCAM_CATEGORY_LABEL[opts.category]} เช่น สลิปโอน, screenshot บทสนทนา, เลขบัญชี, URL, log การโทร ฯลฯ (อย่างน้อย 5 ข้อ)
ใน steps ให้รวมขั้นตอนทั้งออนไลน์ (thaipoliceonline.com), Hotline 1441, การแจ้งธนาคารอายัดบัญชี และการไปสถานีตำรวจ (อย่างน้อย 5 ข้อ เรียงตามลำดับเวลา)`;

  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 2500,
    temperature: 0.2,
    messages: [{ role: 'user', content: prompt }]
  });

  const raw = textOf(msg);
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) {
    return {
      draft: 'ไม่สามารถสร้างร่างบันทึกแจ้งความได้ โปรดลองใหม่อีกครั้ง',
      evidence: [],
      steps: []
    };
  }
  try {
    const parsed = JSON.parse(match[0]);
    return {
      draft: String(parsed.draft ?? ''),
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence.map(String) : [],
      steps: Array.isArray(parsed.steps) ? parsed.steps.map(String) : []
    };
  } catch {
    return {
      draft: raw,
      evidence: [],
      steps: []
    };
  }
}
