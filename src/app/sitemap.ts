import { MetadataRoute } from 'next';
import { ARTICLES } from '../data/articles';

export const dynamic = 'force-dynamic';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface SitemapJobItem {
  id: string;
  scoutId?: string;
  scout?: { id?: string; userId?: string };
  deadline?: string;
  createdAt?: string;
  updatedAt?: string;
  status?: string;
}

interface SitemapDirectoryProfile {
  id: string;
  user_id?: string;
  primary_position?: string;
  bio_summary?: string;
  updated_at?: string;
  created_at?: string;
}

const STATIC_LAST_MODIFIED = new Date('2026-12-06T00:00:00.000Z');

async function fetchActiveJobsForSitemap(): Promise<SitemapJobItem[]> {
  const candidateUrls = [
    `${API_BASE_URL}/jobs?limit=1000&status=active`,
    'http://127.0.0.1:4000/api/jobs?limit=1000&status=active',
    'https://api.jugadorlibre.com/api/jobs?limit=1000&status=active',
  ];

  const todayMs = Date.now() - 24 * 60 * 60 * 1000;

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        const rawItems: SitemapJobItem[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
          ? json.data.items
          : [];
        return rawItems.filter((j) => {
          if (j.status && j.status !== 'active') return false;
          if (j.deadline) {
            const deadlineMs = new Date(j.deadline).getTime();
            if (!Number.isNaN(deadlineMs) && deadlineMs < todayMs) return false;
          }
          return true;
        });
      }
    } catch {
      // Intentar con el siguiente endpoint de fallback
    }
  }

  return [];
}

async function fetchPublicProfilesForSitemap(): Promise<SitemapDirectoryProfile[]> {
  const candidateUrls = [
    `${API_BASE_URL}/players/directory?limit=500`,
    'http://127.0.0.1:4000/api/players/directory?limit=500',
    'https://api.jugadorlibre.com/api/players/directory?limit=500',
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        const items: SitemapDirectoryProfile[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
          ? json.data.items
          : [];
        if (items.length > 0) return items;
      }
    } catch {
      // Intentar siguiente fallback
    }
  }

  return [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/empleos`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/jugadores`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/profesionales`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/articulos`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/ayuda`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/donar`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terminos`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacidad`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  const articleRoutes: MetadataRoute.Sitemap = [...ARTICLES]
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
    .map((art) => ({
      url: `${baseUrl}/articulos/${art.slug}`,
      lastModified: art.publishedAt ? new Date(art.publishedAt) : STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  const [jobs, profiles] = await Promise.all([
    fetchActiveJobsForSitemap(),
    fetchPublicProfilesForSitemap(),
  ]);

  const jobRoutes: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: `${baseUrl}/empleos/${job.id}`,
    lastModified: job.updatedAt ? new Date(job.updatedAt) : job.createdAt ? new Date(job.createdAt) : STATIC_LAST_MODIFIED,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const clubLastModMap = new Map<string, Date>();
  for (const j of jobs) {
    const clubId = j.scout?.userId || j.scout?.id || j.scoutId;
    if (!clubId) continue;
    const candidate = j.updatedAt ? new Date(j.updatedAt) : j.createdAt ? new Date(j.createdAt) : STATIC_LAST_MODIFIED;
    const prev = clubLastModMap.get(clubId);
    if (!prev || candidate > prev) {
      clubLastModMap.set(clubId, candidate);
    }
  }
  const clubRoutes: MetadataRoute.Sitemap = Array.from(clubLastModMap.entries()).map(([clubId, lastModified]) => ({
    url: `${baseUrl}/club/${clubId}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const seenProfileIds = new Set<string>();
  const profileRoutes: MetadataRoute.Sitemap = [];
  for (const p of profiles) {
    const pid = p.user_id || p.id;
    if (!pid || seenProfileIds.has(pid)) continue;
    if (!p.primary_position && !p.bio_summary) continue;
    seenProfileIds.add(pid);
    profileRoutes.push({
      url: `${baseUrl}/perfil/${pid}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : p.created_at ? new Date(p.created_at) : STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  return [...staticRoutes, ...articleRoutes, ...jobRoutes, ...clubRoutes, ...profileRoutes];
}
