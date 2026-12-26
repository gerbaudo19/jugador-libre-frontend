const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function buildCandidateUrls(apiPath: string): string[] {
  const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const isProdRemote =
    process.env.NODE_ENV === 'production' && API_BASE_URL.startsWith('https://');

  const urls = isProdRemote
    ? [`${API_BASE_URL}${cleanPath}`, `https://api.jugadorlibre.com/api${cleanPath}`]
    : [
        `${API_BASE_URL}${cleanPath}`,
        `http://127.0.0.1:4000/api${cleanPath}`,
        `https://api.jugadorlibre.com/api${cleanPath}`,
      ];

  return Array.from(new Set(urls));
}

export interface ServerFetchResult<T> {
  data: T | null;
  status: 'ok' | 'not_found' | 'unavailable';
}

/**
 * Helper detallado para distinguir recursos eliminados (404 real -> notFound())
 * de cold-starts o fallos transitorios de red/5xx (evitando falsos 404 en Googlebot).
 */
export async function fetchApiFromServerDetailed<T = any>(
  apiPath: string,
  options: { timeoutMs?: number; retryOnColdStart?: boolean } = {}
): Promise<ServerFetchResult<T>> {
  const { timeoutMs = 18000, retryOnColdStart = true } = options;
  const candidateUrls = buildCandidateUrls(apiPath);
  let sawNotFound = false;

  for (const url of candidateUrls) {
    const maxAttempts = retryOnColdStart && url.startsWith('https://') ? 3 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (res.ok) {
          return { data: (await res.json()) as T, status: 'ok' };
        }
        if (res.status === 404) {
          sawNotFound = true;
          break;
        }
        if (res.status >= 500 && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 1200 * attempt));
          continue;
        }
      } catch {
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 1200 * attempt));
          continue;
        }
      }
      break;
    }
    if (sawNotFound) {
      return { data: null, status: 'not_found' };
    }
  }

  return { data: null, status: sawNotFound ? 'not_found' : 'unavailable' };
}

/**
 * Helper compatible que retorna `T | null` (para sitemap y listados con fallback vacío).
 */
export async function fetchApiFromServer<T = any>(
  apiPath: string,
  options: { timeoutMs?: number; retryOnColdStart?: boolean } = {}
): Promise<T | null> {
  const result = await fetchApiFromServerDetailed<T>(apiPath, options);
  return result.data;
}
