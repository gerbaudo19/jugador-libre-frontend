import { Locale } from '../i18n/types';

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const MONTHS_SHORT_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function extractYmdParts(value?: string | Date | null): { year: string; month: string; day: string } | null {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const year = String(value.getFullYear());
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return { year, month, day };
  }

  const raw = String(value).trim();
  if (!raw) return null;

  const isoPrefix = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T0[03]:00:00(?:\.0+)?Z?$)/);
  if (isoPrefix) {
    return { year: isoPrefix[1], month: isoPrefix[2], day: isoPrefix[3] };
  }

  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Argentina/Buenos_Aires',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(parsed);
      const year = parts.find((p) => p.type === 'year')?.value;
      const month = parts.find((p) => p.type === 'month')?.value;
      const day = parts.find((p) => p.type === 'day')?.value;
      if (year && month && day) return { year, month, day };
    }
    const fallbackMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (fallbackMatch) {
      return { year: fallbackMatch[1], month: fallbackMatch[2], day: fallbackMatch[3] };
    }
  }

  return null;
}

/**
 * Formatea una fecha calendario como DD/MM/YYYY sin desfases de huso horario (ej: 04/01/2011).
 */
export function formatDateAR(value?: string | Date | null, fallback = ''): string {
  if (!value) return fallback;
  const parts = extractYmdParts(value);
  if (!parts) return String(value);
  return `${parts.day}/${parts.month}/${parts.year}`;
}

/**
 * Formatea una fecha calendario larga en español o inglés (ej: "4 de enero de 2011" / "January 4, 2011").
 */
export function formatDateLongAR(
  value?: string | Date | null,
  fallback = '',
  locale: Locale = 'es'
): string {
  if (!value) return fallback;
  const parts = extractYmdParts(value);
  if (!parts) return String(value);
  const monthIdx = parseInt(parts.month, 10) - 1;
  const dayNum = parseInt(parts.day, 10);
  if (locale === 'en') {
    const monthName = MONTHS_EN[monthIdx] || parts.month;
    return `${monthName} ${dayNum}, ${parts.year}`;
  }
  const monthName = MONTHS_ES[monthIdx] || parts.month;
  return `${dayNum} de ${monthName} de ${parts.year}`;
}

/**
 * Formatea una fecha calendario abreviada en español o inglés (ej: "24 oct 2026" / "Oct 24, 2026").
 */
export function formatDateShortAR(
  value?: string | Date | null,
  fallback = '',
  locale: Locale = 'es'
): string {
  if (!value) return fallback;
  const parts = extractYmdParts(value);
  if (!parts) return String(value);
  const monthIdx = parseInt(parts.month, 10) - 1;
  const dayNum = parseInt(parts.day, 10);
  if (locale === 'en') {
    const monthName = MONTHS_SHORT_EN[monthIdx] || parts.month;
    return `${monthName} ${dayNum}, ${parts.year}`;
  }
  const monthName = MONTHS_SHORT_ES[monthIdx] || parts.month;
  return `${dayNum} ${monthName} ${parts.year}`;
}

/**
 * Formatea un timestamp con fecha y horario en hora de Argentina si no es medianoche exacta.
 */
export function formatDateTimeAR(
  value?: string | Date | null,
  fallback = '',
  locale: Locale = 'es'
): string {
  if (!value) return fallback;
  const raw = value instanceof Date ? value.toISOString() : String(value).trim();
  if (!raw) return fallback;

  if (/^\d{4}-\d{2}-\d{2}(?:$|T0[03]:00:00(?:\.0+)?Z?$)/.test(raw)) {
    return formatDateAR(raw, fallback);
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return formatDateAR(raw, fallback);
  }

  const dtf = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = dtf.formatToParts(parsed);
  const day = parts.find((p) => p.type === 'day')?.value || '';
  const month = parts.find((p) => p.type === 'month')?.value || '';
  const year = parts.find((p) => p.type === 'year')?.value || '';
  const hour = parts.find((p) => p.type === 'hour')?.value || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';

  if (hour === '00' && minute === '00') {
    return `${day}/${month}/${year}`;
  }

  return locale === 'en'
    ? `${day}/${month}/${year} · ${hour}:${minute}`
    : `${day}/${month}/${year} · ${hour}:${minute} hs`;
}

/**
 * Extrae YYYY-MM-DD seguro para inputs nativos <input type="date" />.
 */
export function toDateInputValue(value?: string | Date | null, fallback = ''): string {
  const parts = extractYmdParts(value);
  if (!parts) return fallback;
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * Sanitiza cualquier timestamp ISO crudo (ej: 2011-01-04T03:00:00.000Z) incrustado en textos libres.
 */
export function sanitizeIsoDatesInText(text?: string | null, locale: Locale = 'es'): string {
  if (!text) return '';
  return String(text).replace(
    /\b(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?\b/g,
    (fullMatch) => formatDateTimeAR(fullMatch, fullMatch, locale)
  );
}

/**
 * Limpia valores placeholder de localidad ("A especificar", "Otra Localidad / A especificar").
 */
export function cleanDisplayCity(city?: string | null): string | null {
  if (!city) return null;
  const trimmed = city.trim();
  if (!trimmed) return null;
  if (trimmed.toLowerCase().includes('a especificar')) return null;
  return trimmed;
}

/**
 * Calcula la edad en años a partir de una fecha YYYY-MM-DD sin desfases de zona horaria.
 */
export function calculateAgeFromDateString(dateStr?: string | null): number {
  if (!dateStr) return 0;
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return 0;
  const by = parseInt(m[1], 10);
  const bm = parseInt(m[2], 10) - 1;
  const bd = parseInt(m[3], 10);
  const today = new Date();
  let age = today.getFullYear() - by;
  const md = today.getMonth() - bm;
  if (md < 0 || (md === 0 && today.getDate() < bd)) age--;
  return age > 0 ? age : 0;
}
