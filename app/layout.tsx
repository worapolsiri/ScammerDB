import type { Metadata } from 'next';
import { LangProvider } from '@/lib/lang-context';
import { Header } from '@/components/Header';
import { FooterText } from '@/components/FooterText';
import './globals.css';

export const metadata: Metadata = {
  title: 'ScammerDB — ฐานข้อมูลมิจฉาชีพไทย ค้นหาก่อนโอน',
  description: 'ตรวจสอบเบอร์โทร บัญชีธนาคาร Line ID Facebook และลิงก์ ก่อนโอนเงินหรือรับสาย พร้อม AI ช่วยร่างบันทึกแจ้งความ',
  openGraph: {
    title: 'ScammerDB — ค้นหาก่อนโอน',
    description: 'ฐานข้อมูลมิจฉาชีพไทย ตรวจเบอร์/บัญชี/ลิงก์ ก่อนตกเป็นเหยื่อ',
    locale: 'th_TH',
    type: 'website'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <LangProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="bg-white border-t border-gray-200 mt-12">
            <div className="max-w-5xl mx-auto px-4 py-6 text-xs text-gray-500 leading-relaxed">
              <FooterText />
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
