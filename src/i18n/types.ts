export type Locale = 'es' | 'en';

export const SUPPORTED_LOCALES: readonly Locale[] = ['es', 'en'] as const;
export const DEFAULT_LOCALE: Locale = 'es';
export const LOCALE_COOKIE = 'jl_locale';
export const LOCALE_STORAGE_KEY = 'jl_locale';

export function normalizeLocale(input?: string | null): Locale {
  if (!input) return DEFAULT_LOCALE;
  const clean = input.trim().toLowerCase();
  if (clean === 'en' || clean.startsWith('en-')) return 'en';
  return 'es';
}
