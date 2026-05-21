# ScammerDB — ฐานข้อมูลมิจฉาชีพไทย

Full-stack Next.js 14 app for crowd-sourced Thai scam reports. Search before
you transfer or pick up an unknown call.

## Features

1. **Search (ค้นหาก่อนโอน/รับสาย)** – phone, bank account, Line ID, Facebook, URL.
   Returns risk score 0–100, scam-type badge, report count, AI Thai summary,
   timeline, and Google Safe Browsing verdict for URLs.
2. **Report (แจ้ง scammer)** – form with optional screenshot upload. Claude
   auto-classifies into 7 categories. After submit Claude generates:
   - Draft police report (`บันทึกแจ้งความ`) citing พ.ร.บ.คอมพิวเตอร์ / ป.อ.
   - Checklist of evidence to gather
   - Step-by-step guide (online @ thaipoliceonline.com, hotline 1441, bank freeze hotlines)
   - Downloadable PDF
3. **AI Intelligence** – near-duplicate detection (skips repeat reports within 24h),
   exponential-decay risk scoring, Cloudflare Turnstile anti-spam on the report form.

## Tech stack

- **Next.js 14** (App Router) + **Tailwind CSS**
- **Supabase** (Postgres + Storage)
- **Claude API** — `claude-sonnet-4-20250514`
- **Google Safe Browsing v4** (URL threat lookup)
- **Cloudflare Turnstile** (form CAPTCHA)
- **jsPDF** (client-side report download)

## Quick start

```bash
cp .env.example .env       # fill in keys
npm install
# 1. In Supabase SQL editor, run:  supabase/schema.sql
# 2. Then run:                    supabase/seed.sql   (25 mock entries)
# 3. (Optional) create a Storage bucket named "evidence" set to public
npm run dev
```

Open <http://localhost:3000>.

### Required env vars (`.env`)

| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only — used for all writes |
| `ANTHROPIC_API_KEY` | Claude API key |
| `GOOGLE_SAFE_BROWSING_API_KEY` | URL threat lookup (optional — silently skipped if missing) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | Anti-spam (skipped in dev if unset) |
| `IP_SALT` | Random string for hashing reporter IPs |

## Database

Schema in `supabase/schema.sql`:

- `reports` (id, type, value, value_normalized, description, scam_category,
  risk_score, evidence_hash, evidence_url, reporter_ip_hash, verified, created_at)
- View `reports_aggregated` for stats per (type, value)
- RLS enabled: public can SELECT, writes go through the service role only

## Notes / future work

- **PDF Thai glyphs:** jsPDF's default fonts do not render Thai. The on-screen
  draft and clipboard copy render correctly; for full-fidelity PDF, embed a
  Thai TTF (e.g. Sarabun) via `doc.addFileToVFS` and `doc.setFont`.
- **Hotlines:** bank fraud hotlines in `lib/bank-hotlines.ts` should be
  reviewed periodically; banks occasionally change numbers.
- **Mock data:** all 25 seed entries are fake demo data. Do not treat them as
  actual scam attribution.

## Disclaimer

All data is user-reported. ScammerDB does not guarantee accuracy and is not
legal evidence. Victims should file an official report at
[thaipoliceonline.com](https://thaipoliceonline.com) or call 1441.
