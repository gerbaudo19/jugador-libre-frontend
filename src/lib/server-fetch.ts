const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function buildCandidateUrls(apiPath: string): string[] {
  const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const urls = [
    `${API_BASE_URL}${cleanPath}`,
    `http://127.0.0.1:4000/api${cleanPath}`,
    `https://api.jugadorlibre.com/api${cleanPath}`,
  ];
  return Array.from(new Set(urls));
}

/**
 * Helper compartido para SSR/Sitemap en Next.js con timeout controlado
 * y reintento ante cold-starts / 502-504 transitorios del backend.
 */
export async function fetchApiFromServer<T = any>(
  apiPath: string,
  options: { timeoutMs?: number; retryOnColdStart?: boolean } = {}
): Promise<T | null> {
  const { timeoutMs = 12000, retryOnColdStart = true } = options;
  const candidateUrls = buildCandidateUrls(apiPath);

  for (const url of candidateUrls) {
    const maxAttempts = retryOnColdStart && url.startsWith('https://') ? 2 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (res.ok) {
          return (await res.json()) as T;
        }
        if (res.status === 404) {
          return null;
        }
        if (res.status >= 502 && res.status <= 504 && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
      } catch {
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
      }
      break;
    }
  }

  return null;
}
