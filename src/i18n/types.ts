export type Locale = 'es' | 'en';

export const SUPPORTED_LOCALES: readonly Locale[] = ['es', 'en'] as const;
export const DEFAULT_LOCALE: Locale = 'es';
export const NON_DEFAULT_LOCALES: readonly Locale[] = SUPPORTED_LOCALES.filter(
  (loc) => loc !== DEFAULT_LOCALE
);
export const LOCALE_COOKIE = 'jl_locale';
export const LOCALE_STORAGE_KEY = 'jl_locale';

export function normalizeLocale(input?: string | null): Locale {
  if (!input) return DEFAULT_LOCALE;
  const clean = input.trim().toLowerCase();
  for (const loc of SUPPORTED_LOCALES) {
    if (clean === loc || clean.startsWith(`${loc}-`)) {
      return loc;
    }
  }
  return DEFAULT_LOCALE;
}

/**
 * Extrae el prefijo de idioma no predeterminado de un pathname (ej: `/en/empleos` -> `{ locale: 'en', pathname: '/empleos' }`).
 */
export function stripLocaleFromPathname(rawPathname?: string | null): {
  locale: Locale;
  pathname: string;
} {
  const clean = (rawPathname || '/').split('?')[0].split('#')[0] || '/';
  const normalized = clean.startsWith('/') ? clean : `/${clean}`;

  for (const loc of NON_DEFAULT_LOCALES) {
    if (normalized === `/${loc}`) {
      return { locale: loc, pathname: '/' };
    }
    if (normalized.startsWith(`/${loc}/`)) {
      return { locale: loc, pathname: normalized.slice(loc.length + 1) || '/' };
    }
  }

  return { locale: DEFAULT_LOCALE, pathname: normalized };
}

/**
 * Construye el pathname localizado: el idioma por defecto (`es`) vive en la raíz (`/...`),
 * y los idiomas adicionales viven bajo `/<locale>/...` (ej: `/en/empleos`).
 */
export function localizePathname(rawPathname: string, locale: Locale): string {
  const { pathname } = stripLocaleFromPathname(rawPathname);
  if (locale === DEFAULT_LOCALE) {
    return pathname;
  }
  return pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
}
