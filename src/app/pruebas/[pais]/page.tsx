import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GEO_COUNTRIES, GeoCountryHub, getGeoCountryBySlug } from '../../../data/geo-countries';
import { ARTICLES } from '../../../data/articles';
import { ARTICLES_EN_META } from '../../../data/articles-en-meta';
import { JobOffer } from '../../../types/job';
import { BreadcrumbTrail } from '../../../components/seo/BreadcrumbTrail';
import { safeJsonLd } from '../../../lib/json-ld';
import { fetchApiFromServer } from '../../../lib/server-fetch';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../../i18n/seo';
import { localizePathname } from '../../../i18n/types';

export const dynamic = 'force-dynamic';

interface GeoCountryPageProps {
  params: {
    pais: string;
  };
}

function matchesCountryJob(job: JobOffer, hub: GeoCountryHub): boolean {
  const haystack = [
    job.locationCountry || '',
    job.locationState || '',
    job.locationCity || '',
    job.title || '',
    job.description || '',
  ]
    .join(' ')
    .toLowerCase();

  return hub.matchTokens.some((token) => haystack.includes(token.toLowerCase()));
}

async function fetchActiveJobsForCountry(hub: GeoCountryHub): Promise<{
  countryJobs: JobOffer[];
  fallbackJobs: JobOffer[];
}> {
  const json = await fetchApiFromServer<{ data?: JobOffer[] | { items?: JobOffer[] } }>(
    '/jobs?limit=250&status=active'
  );
  if (!json) return { countryJobs: [], fallbackJobs: [] };

  const allJobs: JobOffer[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
    ? json.data.items
    : [];

  const activeJobs = allJobs.filter((j) => !j.status || j.status === 'active');
  const countryJobs = activeJobs.filter((j) => matchesCountryJob(j, hub)).slice(0, 12);
  const fallbackJobs = activeJobs.slice(0, 6);

  return { countryJobs, fallbackJobs };
}

export async function generateMetadata({ params }: GeoCountryPageProps): Promise<Metadata> {
  const hub = getGeoCountryBySlug(params.pais);
  if (!hub) return {};

  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const alternates = buildLanguageAlternates(`/pruebas/${hub.slug}`, locale, baseUrl);

  const title = `${pickLocalized(locale, hub.title)} | Jugador Libre`;
  const description = pickLocalized(locale, hub.description);

  return {
    title: { absolute: title },
    description,
    keywords: [
      ...hub.localTerms,
      ...hub.cities.map((c) => `pruebas de fútbol ${c.toLowerCase()}`),
      'jugador libre',
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/og-image.png`],
    },
    other: {
      'geo.region': hub.isoRegion,
      'geo.placename': `${hub.countryName.es} (${hub.cities.slice(0, 4).join(', ')})`,
    },
  };
}

export default async function GeoCountryTrialsPage({ params }: GeoCountryPageProps) {
  const hub = getGeoCountryBySlug(params.pais);
  if (!hub) {
    notFound();
  }

  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const { countryJobs, fallbackJobs } = await fetchActiveJobsForCountry(hub);
  const displayedJobs = countryJobs.length > 0 ? countryJobs : fallbackJobs;

  const relatedArticles = hub.relatedArticleSlugs
    .map((slug) => ARTICLES.find((a) => a.slug === slug))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Pruebas por País', en: 'Trials by Country' }),
      href: localizePathname('/pruebas', locale),
      absoluteUrl: buildLocalizedUrl('/pruebas', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, hub.countryName),
      href: localizePathname(`/pruebas/${hub.slug}`, locale),
      absoluteUrl: buildLocalizedUrl(`/pruebas/${hub.slug}`, locale, baseUrl),
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: hub.faqs.map((f) => ({
      '@type': 'Question',
      name: pickLocalized(locale, f.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: pickLocalized(locale, f.answer),
      },
    })),
  };

  const itemListJsonLd =
    displayedJobs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: pickLocalized(locale, hub.h1),
          itemListElement: displayedJobs.map((job, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: job.title || job.positionSought,
            url: buildLocalizedUrl(`/empleos/${job.id}`, locale, baseUrl),
          })),
        }
      : null;

  return (
    <main className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }}
        />
      )}

      <div className="border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Hero + Answer-First GEO Summary */}
        <header className="space-y-5 border-b border-white/[0.08] pb-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
            <span className="px-2.5 py-0.5 bg-[#16211B] border border-[#22C55E]/40 text-[#22C55E] font-bold">
              {hub.isoRegion} · {pickLocalized(locale, hub.countryName)}
            </span>
            <span className="text-[#8A948E]">
              {pickLocalized(locale, {
                es: 'Captación Masculina, Femenina y Cuerpo Técnico',
                en: 'Men’s, Women’s & Coaching Staff Scouting',
              })}
            </span>
          </div>

          <h1 className="jl-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.02em]">
            {pickLocalized(locale, hub.h1)}
          </h1>

          {/* Answer-First Box para Google AI Overviews / ChatGPT / Perplexity */}
          <div className="bg-[#121715] border-l-2 border-[#22C55E] p-5 text-sm sm:text-base text-[#ECEAE4]/90 leading-relaxed">
            {pickLocalized(locale, hub.answerFirst)}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`${localizePathname('/empleos', locale)}?country=${encodeURIComponent(hub.queryFilter)}`}
              className="px-5 py-2.5 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
            >
              {pickLocalized(locale, {
                es: `Filtrar convocatorias en ${hub.countryName.es}`,
                en: `Filter trials in ${hub.countryName.en}`,
              })}
            </Link>
            <Link
              href={localizePathname('/jugadores', locale)}
              className="px-4 py-2.5 bg-[#121715] border border-white/[0.14] hover:border-[#22C55E] text-xs font-semibold text-[#ECEAE4]"
            >
              {pickLocalized(locale, { es: 'Directorio Masculino', en: 'Men’s Directory' })}
            </Link>
            <Link
              href={localizePathname('/jugadoras', locale)}
              className="px-4 py-2.5 bg-[#121715] border border-white/[0.14] hover:border-[#22C55E] text-xs font-semibold text-[#ECEAE4]"
            >
              {pickLocalized(locale, { es: 'Directorio Femenino', en: 'Women’s Directory' })}
            </Link>
            <Link
              href={localizePathname('/profesionales', locale)}
              className="px-4 py-2.5 bg-[#121715] border border-white/[0.14] hover:border-[#22C55E] text-xs font-semibold text-[#ECEAE4]"
            >
              {pickLocalized(locale, { es: 'Cuerpo Técnico y Staff', en: 'Coaching Staff' })}
            </Link>
          </div>
        </header>

        {/* Tabla estructurada de categorías, ventanas y requisitos */}
        <section aria-labelledby="leagues-heading" className="space-y-4">
          <h2 id="leagues-heading" className="jl-display text-xl sm:text-2xl font-bold">
            {pickLocalized(locale, {
              es: `Categorías, Ventanas de Prueba y Requisitos en ${hub.countryName.es}`,
              en: `Divisions, Trial Windows & Entry Requirements in ${hub.countryName.en}`,
            })}
          </h2>
          <div
            role="region"
            tabIndex={0}
            aria-labelledby="leagues-heading"
            className="jl-table-cq bg-[#121715] border border-white/[0.1] overflow-x-auto"
          >
            <table className="jl-responsive-table w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0A0D0C] border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#8A948E]">
                  <th className="py-3 px-4">
                    {pickLocalized(locale, { es: 'División / Categoría', en: 'Division / Level' })}
                  </th>
                  <th className="py-3 px-4">
                    {pickLocalized(locale, { es: 'Ventanas habituales', en: 'Main Windows' })}
                  </th>
                  <th className="py-3 px-4">
                    {pickLocalized(locale, {
                      es: 'Documentación y requisitos',
                      en: 'Required Documents',
                    })}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {hub.leagues.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#161D1A]">
                    <td
                      data-label={pickLocalized(locale, { es: 'División', en: 'Division' })}
                      className="py-3.5 px-4 font-semibold text-[#ECEAE4]"
                    >
                      {pickLocalized(locale, row.division)}
                    </td>
                    <td
                      data-label={pickLocalized(locale, { es: 'Ventanas', en: 'Windows' })}
                      className="py-3.5 px-4 text-[#22C55E] font-mono text-xs"
                    >
                      {pickLocalized(locale, row.window)}
                    </td>
                    <td
                      data-label={pickLocalized(locale, { es: 'Requisitos', en: 'Requirements' })}
                      className="py-3.5 px-4 text-[#A0A8A3]"
                    >
                      {pickLocalized(locale, row.requirements)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-mono text-[#6D7671]">
              {pickLocalized(locale, { es: 'Principales sedes:', en: 'Main scouting cities:' })}
            </span>
            {hub.cities.map((city) => (
              <span
                key={city}
                className="px-2.5 py-1 bg-[#121715] border border-white/[0.08] text-xs text-[#A0A8A3]"
              >
                {city}
              </span>
            ))}
          </div>
        </section>

        {/* Convocatorias activas */}
        <section aria-labelledby="active-trials-heading" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="active-trials-heading" className="jl-display text-xl sm:text-2xl font-bold">
              {countryJobs.length > 0
                ? pickLocalized(locale, {
                    es: `Convocatorias y Vacantes Activas en ${hub.countryName.es}`,
                    en: `Active Trials & Club Openings in ${hub.countryName.en}`,
                  })
                : pickLocalized(locale, {
                    es: 'Convocatorias Internacionales Abiertas en Jugador Libre',
                    en: 'Open International Trials & Club Vacancies on Jugador Libre',
                  })}
            </h2>
            <Link
              href={localizePathname('/empleos', locale)}
              className="text-xs font-semibold text-[#22C55E] hover:underline"
            >
              {pickLocalized(locale, { es: 'Ver tablero completo →', en: 'View all listings →' })}
            </Link>
          </div>

          {displayedJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedJobs.map((job) => (
                <Link
                  key={job.id}
                  href={localizePathname(`/empleos/${job.id}`, locale)}
                  className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E] p-5 flex flex-col justify-between gap-3 transition-colors group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#8A948E]">
                      <span>
                        {[job.locationCity, job.locationCountry].filter(Boolean).join(', ') ||
                          hub.countryName.es}
                      </span>
                      <span className="text-[#22C55E]">{job.positionSought}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors">
                      {job.title || job.positionSought}
                    </h3>
                    {job.description && (
                      <p className="text-xs text-[#A0A8A3] line-clamp-2">{job.description}</p>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#22C55E]">
                    {pickLocalized(locale, {
                      es: 'Ver requisitos y postularse →',
                      en: 'View requirements & apply →',
                    })}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-[#121715] border border-white/[0.08] text-xs text-[#A0A8A3]">
              {pickLocalized(locale, {
                es: 'Registrate gratis y activá tu ficha técnica para recibir alertas cuando los clubes de tu ciudad abran nuevas fechas.',
                en: 'Register for free and activate your profile to get discovered when clubs in your city publish new trial dates.',
              })}
            </div>
          )}
        </section>

        {/* Guías editoriales relacionadas */}
        {relatedArticles.length > 0 && (
          <section aria-labelledby="guides-heading" className="space-y-4">
            <h2 id="guides-heading" className="jl-display text-xl sm:text-2xl font-bold">
              {pickLocalized(locale, {
                es: `Guías Oficiales para Futbolistas y Staff en ${hub.countryName.es}`,
                en: `Official Scouting & Career Guides for ${hub.countryName.en}`,
              })}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedArticles.map((art) => {
                const enMeta = ARTICLES_EN_META[art.slug];
                const artTitle = locale === 'en' && enMeta?.title ? enMeta.title : art.title;
                const artDesc =
                  locale === 'en' && enMeta?.description ? enMeta.description : art.description;
                return (
                  <Link
                    key={art.slug}
                    href={localizePathname(`/articulos/${art.slug}`, locale)}
                    className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E] p-5 space-y-2 transition-colors group"
                  >
                    <span className="text-[10px] font-mono uppercase text-[#22C55E]">
                      {art.category} · {art.readTime}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#ECEAE4] group-hover:text-[#22C55E]">
                      {artTitle}
                    </h3>
                    <p className="text-xs text-[#A0A8A3] line-clamp-2">{artDesc}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Preguntas frecuentes con <details>/<summary> nativos (Modern Web Guidance) */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="jl-display text-xl sm:text-2xl font-bold">
            {pickLocalized(locale, {
              es: `Preguntas Frecuentes sobre Pruebas en ${hub.countryName.es}`,
              en: `Frequently Asked Questions: Football Trials in ${hub.countryName.en}`,
            })}
          </h2>
          <div className="space-y-3">
            {hub.faqs.map((f, idx) => (
              <details
                key={idx}
                name="country-faq"
                open={idx === 0}
                className="bg-[#121715] border border-white/[0.1] p-4 group"
              >
                <summary className="font-semibold text-sm text-[#ECEAE4] cursor-pointer select-none">
                  {pickLocalized(locale, f.question)}
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                  {pickLocalized(locale, f.answer)}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Cross-links a otros países */}
        <nav
          aria-label={pickLocalized(locale, {
            es: 'Explorar otros países',
            en: 'Explore other countries',
          })}
          className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-3 text-xs"
        >
          <span className="font-mono uppercase text-[#6D7671]">
            {pickLocalized(locale, { es: 'Otros países:', en: 'Other countries:' })}
          </span>
          {GEO_COUNTRIES.filter((c) => c.slug !== hub.slug).map((c) => (
            <Link
              key={c.slug}
              href={localizePathname(`/pruebas/${c.slug}`, locale)}
              className="px-3 py-1.5 bg-[#121715] border border-white/[0.1] hover:border-[#22C55E] text-[#ECEAE4]"
            >
              {pickLocalized(locale, c.countryName)}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
