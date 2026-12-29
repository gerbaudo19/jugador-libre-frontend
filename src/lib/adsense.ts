/**
 * Configuración centralizada y guardas de seguridad para Google AdSense en Jugador Libre.
 * Diseñado con enfoque "Zero-CLS", activación por variables de entorno y protección estricta
 * de rutas de conversión, perfiles públicos (QR) y paneles privados.
 */

const PLACEHOLDER_PATTERNS = [
  /^ca-pub-x+$/i,
  /^pub-x+$/i,
  /^ca-pub-0+$/,
  /^pub-0+$/,
];

/**
 * Normaliza y valida el Client ID de Google AdSense (formato `ca-pub-XXXXXXXXXXXXXXXX`).
 * Devuelve `null` si no está configurado o si contiene un valor de ejemplo/placeholder.
 */
export function normalizeAdsenseClientId(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(trimmed)) return null;
  }

  const normalized = trimmed.startsWith('pub-') ? `ca-${trimmed}` : trimmed;
  if (!/^ca-pub-\d{10,20}$/.test(normalized)) {
    return null;
  }

  return normalized;
}

/**
 * Extrae el Publisher ID (`pub-XXXXXXXXXXXXXXXX`) requerido por el estándar IAB `ads.txt`.
 */
export function extractPublisherId(raw?: string | null): string | null {
  const clientId = normalizeAdsenseClientId(raw);
  if (!clientId) return null;
  return clientId.replace(/^ca-/, '');
}

/**
 * Genera el contenido oficial de `/ads.txt` según la especificación IAB Tech Lab.
 * Si aún no se configuró `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, devuelve un archivo válido con comentarios.
 */
export function buildAdsTxtContent(rawClientId?: string | null): string {
  const publisherId = extractPublisherId(rawClientId);
  if (!publisherId) {
    return [
      '# Jugador Libre - Authorized Digital Sellers (ads.txt)',
      '# Estado: Pendiente de activación de NEXT_PUBLIC_ADSENSE_CLIENT_ID en variables de entorno.',
      '',
    ].join('\n');
  }

  return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;
}

/**
 * Prefijos de rutas donde está estrictamente prohibido renderizar bloques publicitarios
 * para proteger conversión, fichas compartidas por QR, flujos de menores/formularios y paneles internos.
 */
export const FORBIDDEN_AD_ROUTE_PREFIXES = [
  '/perfil',
  '/club',
  '/wizard',
  '/admin',
  '/login',
  '/registro',
  '/ajustes',
  '/mis-solicitudes',
  '/recuperar-contrasena',
  '/restablecer-contrasena',
  '/donar',
  '/publicitar',
  '/destacar',
  '/shortlist',
  '/para-clubes',
] as const;

/**
 * Rutas públicas informativas y de exploración donde se permite renderizar bloques nativos discretos.
 */
export const ALLOWED_AD_ROUTE_PREFIXES = [
  '/articulos',
  '/empleos',
  '/jugadores',
  '/jugadoras',
  '/profesionales',
  '/pruebas',
  '/ayuda',
] as const;

import { stripLocaleFromPathname } from '../i18n/types';

/**
 * Defensa en profundidad: verifica si un pathname permite renderizar anuncios.
 * Permite la Landing Page (`/`) en su bloque discreto inferior y rutas informativas/directorios
 * (incluyendo prefijos multi-idioma como `/en/empleos`), bloqueando estrictamente fichas QR (`/perfil/*`, `/club/*`), formularios y paneles privados.
 */
export function isAdAllowedOnPathname(pathname?: string | null): boolean {
  if (!pathname) return false;

  const { pathname: cleanPath } = stripLocaleFromPathname(pathname);
  if (cleanPath === '/') return true;

  // Excluir `/empleos/nueva` (formulario de creación de convocatoria de club)
  if (cleanPath.startsWith('/empleos/nueva')) return false;

  for (const forbidden of FORBIDDEN_AD_ROUTE_PREFIXES) {
    if (cleanPath === forbidden || cleanPath.startsWith(`${forbidden}/`)) {
      return false;
    }
  }

  return ALLOWED_AD_ROUTE_PREFIXES.some(
    (allowed) => cleanPath === allowed || cleanPath.startsWith(`${allowed}/`)
  );
}

export function getAdsenseConfig() {
  return {
    clientId: normalizeAdsenseClientId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID),
    slots: {
      article: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE || '').trim(),
      inFeed: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED || '').trim(),
      horizontal: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_HORIZONTAL || '').trim(),
    },
  };
}

export type AdProvider = 'adsense' | 'adsterra';

const ADSTERRA_PLACEHOLDER_PATTERNS = [
  /^x+$/i,
  /^0+$/,
  /^tu[_-]?key/i,
  /^your[_-]?key/i,
  /^placeholder/i,
];

/**
 * Normaliza y valida una clave de bloque de Adsterra (por defecto hash hex de 32 caracteres).
 * Devuelve `null` si está vacía o contiene un placeholder.
 */
export function normalizeAdsterraKey(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  for (const pattern of ADSTERRA_PLACEHOLDER_PATTERNS) {
    if (pattern.test(trimmed)) return null;
  }

  if (!/^[a-zA-Z0-9]{16,64}$/.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export function getAdsterraConfig() {
  const rawHost = (process.env.NEXT_PUBLIC_ADSTERRA_SCRIPT_HOST || '').trim();
  const scriptHost = rawHost.replace(/^https?:\/\//, '').replace(/^\/+|\/+$/g, '') || 'www.highperformanceformat.com';
  const rawNativeHost = (process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_HOST || '').trim();
  const nativeHost = rawNativeHost.replace(/^https?:\/\//, '').replace(/^\/+|\/+$/g, '') || 'bauval.org/21';

  return {
    key728x90: normalizeAdsterraKey(process.env.NEXT_PUBLIC_ADSTERRA_KEY_728X90),
    key320x50: normalizeAdsterraKey(process.env.NEXT_PUBLIC_ADSTERRA_KEY_320X50),
    key300x250: normalizeAdsterraKey(process.env.NEXT_PUBLIC_ADSTERRA_KEY_300X250),
    nativeKey: normalizeAdsterraKey(process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_KEY),
    scriptHost,
    nativeHost,
  };
}

/**
 * Construye la URL final del script de Adsterra según el dominio asignado:
 * - Dominio clásico `highperformanceformat.com`: `https://<host>/<key>/invoke.js`
 * - Dominios anti-adblock con ruta (ej. `bauval.org/22` o `bauval.org/21`): `https://<host>/<key>`
 */
export function buildAdsterraScriptSrc(adKey: string, scriptHost: string): string {
  const safeHost =
    scriptHost
      .replace(/^https?:\/\//, '')
      .replace(/[^a-zA-Z0-9./-]/g, '')
      .replace(/\.{2,}/g, '.')
      .replace(/^\/+|\/+$/g, '') || 'www.highperformanceformat.com';

  if (safeHost.includes('highperformanceformat.com')) {
    return `https://${safeHost}/${adKey}/invoke.js`;
  }
  return `https://${safeHost}/${adKey}`;
}

export function hasAnyAdsterraKey(): boolean {
  const cfg = getAdsterraConfig();
  return Boolean(cfg.key728x90 || cfg.key320x50 || cfg.key300x250 || cfg.nativeKey);
}

/**
 * Determina el proveedor publicitario activo:
 * - Si `NEXT_PUBLIC_AD_PROVIDER=adsterra`, fuerza Adsterra (útil para pruebas o transición).
 * - Si `NEXT_PUBLIC_AD_PROVIDER=adsense`, fuerza AdSense.
 * - En modo `auto` (por defecto): usa AdSense si ya está aprobado/configurado; de lo contrario usa Adsterra.
 */
export function resolveActiveAdProvider(): AdProvider | null {
  const mode = (process.env.NEXT_PUBLIC_AD_PROVIDER || 'auto').trim().toLowerCase();
  const { clientId } = getAdsenseConfig();
  const adsterraReady = hasAnyAdsterraKey();

  if (mode === 'adsterra') {
    return adsterraReady ? 'adsterra' : null;
  }
  if (mode === 'adsense') {
    return clientId ? 'adsense' : null;
  }

  if (clientId) return 'adsense';
  if (adsterraReady) return 'adsterra';
  return null;
}
