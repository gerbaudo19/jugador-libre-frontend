'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

interface LanguageSwitcherProps {
  lightSurface?: boolean;
  className?: string;
}

export function LanguageSwitcher({ lightSurface = false, className = '' }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();

  const containerCls = lightSurface
    ? 'border-[#111614]/20 bg-transparent text-[#111614]'
    : 'border-white/[0.14] bg-[#0E1311]/80 text-[#ECEAE4]';

  const activeCls = lightSurface
    ? 'bg-[#111614] text-[#F4F2EC] font-bold'
    : 'bg-[#22C55E] text-[#0A0D0C] font-bold';

  const inactiveCls = lightSurface
    ? 'text-[#111614]/65 hover:text-[#111614]'
    : 'text-[#A0A8A3] hover:text-[#ECEAE4]';

  return (
    <div
      role="group"
      aria-label={locale === 'en' ? 'Select language' : 'Seleccionar idioma'}
      data-testid="language-switcher"
      className={`inline-flex items-center border rounded-none text-[11px] font-mono tracking-[0.08em] uppercase select-none ${containerCls} ${className}`}
    >
      <button
        type="button"
        onClick={() => setLocale('es')}
        aria-pressed={locale === 'es'}
        data-testid="lang-btn-es"
        className={`px-2.5 py-1.5 rounded-none transition-colors cursor-pointer ${
          locale === 'es' ? activeCls : inactiveCls
        }`}
      >
        ES
      </button>
      <span
        aria-hidden="true"
        className={`w-px h-3.5 ${lightSurface ? 'bg-[#111614]/15' : 'bg-white/[0.12]'}`}
      />
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        data-testid="lang-btn-en"
        className={`px-2.5 py-1.5 rounded-none transition-colors cursor-pointer ${
          locale === 'en' ? activeCls : inactiveCls
        }`}
      >
        EN
      </button>
    </div>
  );
}
