'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  Locale,
  localizePathname,
  normalizeLocale,
  stripLocaleFromPathname,
} from '../i18n/types';

interface LanguageContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  tx: <T>(es: T, en: T) => T;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  isEn: false,
  setLocale: () => {},
  toggleLocale: () => {},
  tx: (es) => es,
});

function readClientLocale(): Locale | null {
  if (typeof window === 'undefined') return null;

  try {
    const { locale: pathLocale } = stripLocaleFromPathname(window.location.pathname);
    if (pathLocale !== DEFAULT_LOCALE) {
      return pathLocale;
    }
  } catch {
    // ignore pathname error
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'es') {
      return urlLang;
    }
  } catch {
    // ignore URL error
  }

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'es') {
      return stored;
    }
  } catch {
    // ignore storage error
  }

  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=(es|en)(?:;|$)`));
    if (match && (match[1] === 'en' || match[1] === 'es')) {
      return match[1] as Locale;
    }
  } catch {
    // ignore cookie error
  }

  return null;
}

function persistClientLocale(next: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // ignore storage error
  }
  try {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore cookie error
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = next;
  }
}

export function LanguageProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(normalizeLocale(initialLocale));

  useEffect(() => {
    const detected = readClientLocale();
    if (detected) {
      setLocaleState(detected);
      persistClientLocale(detected);
    } else if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = locale;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((next: Locale) => {
    const normalized = normalizeLocale(next);
    setLocaleState(normalized);
    persistClientLocale(normalized);
    if (typeof window !== 'undefined') {
      const targetPath = localizePathname(window.location.pathname, normalized);
      if (targetPath !== window.location.pathname) {
        window.location.assign(`${targetPath}${window.location.search}`);
      }
    }
  }, []);

  const toggleLocale = useCallback(() => {
    const next: Locale = locale === 'es' ? 'en' : 'es';
    setLocale(next);
  }, [locale, setLocale]);

  const tx = useCallback(
    <T,>(es: T, en: T): T => {
      return locale === 'en' ? en : es;
    },
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      isEn: locale === 'en',
      setLocale,
      toggleLocale,
      tx,
    }),
    [locale, setLocale, toggleLocale, tx]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
