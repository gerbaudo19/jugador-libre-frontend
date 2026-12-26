import { headers } from 'next/headers';
import {
  DEFAULT_LOCALE,
  Locale,
  SUPPORTED_LOCALES,
  localizePathname,
  normalizeLocale,
  stripLocaleFromPathname,
} from './types';

// `es` sin bloqueo regional apunta a todos los países hispanohablantes (AR, MX, ES, CL, PE, CO, UY)
const HREFLANG_REGION_MAP: Partial<Record<Locale, string>> = {};

const OG_LOCALE_MAP: Record<Locale, string> = {
  es: 'es_AR',
  en: 'en_US',
};

/**
 * Lee el idioma activo en Server Components desde el header `x-jl-locale` inyectado por `middleware.ts`.
 * Seguro fuera del contexto de request (ej. tests unitarios).
 */
export function getServerLocale(): Locale {
  try {
    const hdrs = headers();
    const raw = hdrs.get('x-jl-locale');
    return normalizeLocale(raw);
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function getOgLocale(locale: Locale): string {
  return OG_LOCALE_MAP[locale] || 'es_AR';
}

export function pickLocalized<T>(
  locale: Locale,
  translations: Partial<Record<Locale, T>> & { es: T }
): T {
  return translations[locale] ?? translations.en ?? translations.es;
}

export function buildLocalizedUrl(
  rawPathname: string,
  locale: Locale,
  baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com'
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const localizedPath = localizePathname(rawPathname, locale);
  return localizedPath === '/' ? cleanBase : `${cleanBase}${localizedPath}`;
}

/**
 * Genera `alternates` SEO escalables con `canonical` auto-referenciado para el idioma activo
 * y `hreflang` para todos los idiomas de `SUPPORTED_LOCALES`.
 */
export function buildLanguageAlternates(
  rawPathname: string,
  activeLocale: Locale = DEFAULT_LOCALE,
  baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com'
) {
  const { pathname } = stripLocaleFromPathname(rawPathname);
  const languages: Record<string, string> = {};

  for (const loc of SUPPORTED_LOCALES) {
    const url = buildLocalizedUrl(pathname, loc, baseUrl);
    const regionTag = HREFLANG_REGION_MAP[loc];
    if (regionTag) {
      languages[regionTag] = url;
    }
    languages[loc] = url;
  }

  languages['x-default'] = buildLocalizedUrl(pathname, DEFAULT_LOCALE, baseUrl);

  return {
    canonical: buildLocalizedUrl(pathname, activeLocale, baseUrl),
    languages,
  };
}
