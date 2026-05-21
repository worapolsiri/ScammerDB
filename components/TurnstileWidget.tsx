'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: any) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

interface Props {
  onToken: (token: string) => void;
}

export function TurnstileWidget({ onToken }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !ref.current) return;
    if (document.querySelector('script[data-turnstile]')) return tryRender();

    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.defer = true;
    s.setAttribute('data-turnstile', '1');
    s.onload = tryRender;
    document.head.appendChild(s);

    function tryRender() {
      const tick = setInterval(() => {
        if (window.turnstile && ref.current) {
          clearInterval(tick);
          window.turnstile.render(ref.current, {
            sitekey: siteKey,
            callback: onToken
          });
        }
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!siteKey) {
    return (
      <div className="text-xs text-gray-500 italic">
        (ปิดการตรวจ Turnstile เนื่องจากยังไม่ตั้ง NEXT_PUBLIC_TURNSTILE_SITE_KEY — เหมาะสำหรับ dev เท่านั้น)
      </div>
    );
  }
  return <div ref={ref} />;
}
