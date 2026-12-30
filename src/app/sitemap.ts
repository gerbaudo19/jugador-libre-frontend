import { MetadataRoute } from 'next';
import { ARTICLES } from '../data/articles';
import { GEO_COUNTRIES } from '../data/geo-countries';
import { PLAYER_POSITION_HUBS } from '../data/player-position-hubs';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../i18n/types';
import { buildLanguageAlternates, buildLocalizedUrl } from '../i18n/seo';
import { fetchApiFromServer } from '../lib/server-fetch';

export const dynamic = 'force-dynamic';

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

const STATIC_LAST_MODIFIED = new Date('2026-12-26T00:00:00.000Z');

async function fetchActiveJobsForSitemap(): Promise<SitemapJobItem[]> {
  const todayMs = Date.now() - 24 * 60 * 60 * 1000;
  const json = await fetchApiFromServer<{ data?: SitemapJobItem[] | { items?: SitemapJobItem[] } }>(
    '/jobs?limit=1000&status=active',
    { timeoutMs: 15000 }
  );
  if (!json) return [];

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

async function fetchPublicProfilesForSitemap(): Promise<SitemapDirectoryProfile[]> {
  const json = await fetchApiFromServer<{
    data?: SitemapDirectoryProfile[] | { items?: SitemapDirectoryProfile[] };
  }>('/players/directory?limit=500', { timeoutMs: 15000 });
  if (!json) return [];

  return Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
    ? json.data.items
    : [];
}

async function fetchPublicClubsForSitemap(): Promise<Array<{ id: string; updated_at?: string; createdAt?: string }>> {
  const json = await fetchApiFromServer<{
    data?: Array<{ id: string; updated_at?: string; createdAt?: string }>;
  }>('/scouts/directory?limit=200', { timeoutMs: 15000 });
  return Array.isArray(json?.data) ? json!.data! : [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const now = new Date();

  const expandLocalizedEntries = (
    rawPath: string,
    lastModified: Date,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    priority: number
  ): MetadataRoute.Sitemap => {
    const alternates = {
      languages: buildLanguageAlternates(rawPath, DEFAULT_LOCALE, baseUrl).languages,
    };
    return SUPPORTED_LOCALES.map((loc) => ({
      url: buildLocalizedUrl(rawPath, loc, baseUrl),
      lastModified,
      changeFrequency,
      priority: loc === DEFAULT_LOCALE ? priority : Math.max(0.3, Number((priority - 0.05).toFixed(2))),
      alternates,
    }));
  };

  const staticRoutes: MetadataRoute.Sitemap = [
    ...expandLocalizedEntries('/', STATIC_LAST_MODIFIED, 'daily', 1.0),
    ...expandLocalizedEntries('/empleos', now, 'hourly', 0.95),
    ...expandLocalizedEntries('/jugadores', now, 'daily', 0.9),
    ...PLAYER_POSITION_HUBS.flatMap((hub) =>
      expandLocalizedEntries(`/jugadores/${hub.slug}`, now, 'daily', 0.88)
    ),
    ...expandLocalizedEntries('/jugadoras', now, 'daily', 0.9),
    ...expandLocalizedEntries('/profesionales', now, 'daily', 0.9),
    ...expandLocalizedEntries('/clubes', now, 'daily', 0.88),
    ...expandLocalizedEntries('/para-clubes', STATIC_LAST_MODIFIED, 'weekly', 0.88),
    ...expandLocalizedEntries('/pruebas', now, 'daily', 0.9),
    ...GEO_COUNTRIES.flatMap((c) =>
      expandLocalizedEntries(`/pruebas/${c.slug}`, now, 'daily', 0.9)
    ),
    ...expandLocalizedEntries('/articulos', STATIC_LAST_MODIFIED, 'daily', 0.9),
    ...expandLocalizedEntries('/nosotros', STATIC_LAST_MODIFIED, 'monthly', 0.8),
    ...expandLocalizedEntries('/ayuda', STATIC_LAST_MODIFIED, 'monthly', 0.6),
    ...expandLocalizedEntries('/contacto', STATIC_LAST_MODIFIED, 'monthly', 0.7),
    ...expandLocalizedEntries('/donar', STATIC_LAST_MODIFIED, 'monthly', 0.5),
    ...expandLocalizedEntries('/transparencia', STATIC_LAST_MODIFIED, 'monthly', 0.6),
    ...expandLocalizedEntries('/terminos', STATIC_LAST_MODIFIED, 'monthly', 0.4),
    ...expandLocalizedEntries('/privacidad', STATIC_LAST_MODIFIED, 'monthly', 0.4),
  ];

  const articleRoutes: MetadataRoute.Sitemap = [...ARTICLES]
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
    .flatMap((art) =>
      expandLocalizedEntries(
        `/articulos/${art.slug}`,
        art.publishedAt ? new Date(art.publishedAt) : STATIC_LAST_MODIFIED,
        'weekly',
        0.85
      )
    );

  const [jobs, profiles, directoryClubs] = await Promise.all([
    fetchActiveJobsForSitemap(),
    fetchPublicProfilesForSitemap(),
    fetchPublicClubsForSitemap(),
  ]);

  const jobRoutes: MetadataRoute.Sitemap = jobs.flatMap((job) =>
    expandLocalizedEntries(
      `/empleos/${job.id}`,
      job.updatedAt ? new Date(job.updatedAt) : job.createdAt ? new Date(job.createdAt) : STATIC_LAST_MODIFIED,
      'daily',
      0.85
    )
  );

  const clubLastModMap = new Map<string, Date>();
  for (const club of directoryClubs) {
    if (!club.id) continue;
    const candidate = club.updated_at
      ? new Date(club.updated_at)
      : club.createdAt
      ? new Date(club.createdAt)
      : STATIC_LAST_MODIFIED;
    clubLastModMap.set(club.id, candidate);
  }
  for (const j of jobs) {
    const clubId = j.scout?.userId || j.scout?.id || j.scoutId;
    if (!clubId) continue;
    const candidate = j.updatedAt ? new Date(j.updatedAt) : j.createdAt ? new Date(j.createdAt) : STATIC_LAST_MODIFIED;
    const prev = clubLastModMap.get(clubId);
    if (!prev || candidate > prev) {
      clubLastModMap.set(clubId, candidate);
    }
  }
  const clubRoutes: MetadataRoute.Sitemap = Array.from(clubLastModMap.entries()).flatMap(
    ([clubId, lastModified]) =>
      expandLocalizedEntries(`/club/${clubId}`, lastModified, 'weekly', 0.75)
  );

  const seenProfileIds = new Set<string>();
  const profileRoutes: MetadataRoute.Sitemap = [];
  for (const p of profiles) {
    const pid = p.user_id || p.id;
    if (!pid || seenProfileIds.has(pid)) continue;
    if (!p.primary_position && !p.bio_summary) continue;
    seenProfileIds.add(pid);
    const lastMod = p.updated_at ? new Date(p.updated_at) : p.created_at ? new Date(p.created_at) : STATIC_LAST_MODIFIED;
    profileRoutes.push(...expandLocalizedEntries(`/perfil/${pid}`, lastMod, 'weekly', 0.75));
  }

  return [...staticRoutes, ...articleRoutes, ...jobRoutes, ...clubRoutes, ...profileRoutes];
}
