'use client';

import { useLang } from '@/lib/lang-context';

export function FooterText() {
  const { t } = useLang();
  return (
    <p>
      {t.disclaimer}{' '}
      <a className="underline" href="https://thaipoliceonline.com" target="_blank" rel="noreferrer">
        thaipoliceonline.com
      </a>{' '}
      {t.disclaimerSuffix}
    </p>
  );
}
