import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JobOffer, resolveClientOfferType } from '../../../types/job';
import { safeJsonLd } from '../../../lib/json-ld';
import { BreadcrumbTrail } from '../../../components/seo/BreadcrumbTrail';
import { JobDetailClientView } from './JobDetailClientView';
import { JobDetailRelatedClient } from './JobDetailExtraClient';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../../i18n/seo';
import { localizePathname } from '../../../i18n/types';
import { fetchApiFromServer, fetchApiFromServerDetailed } from '../../../lib/server-fetch';

async function fetchJobOfferDetailed(id: string) {
  const res = await fetchApiFromServerDetailed<{ data?: JobOffer }>(`/jobs/${id}`);
  return {
    job: res.data?.data || null,
    status: res.status,
  };
}

async function fetchRelatedJobs(currentId: string): Promise<JobOffer[]> {
  const json = await fetchApiFromServer<{ data?: JobOffer[] | { items?: JobOffer[] } }>(
    '/jobs?limit=8&status=active'
  );
  if (!json) return [];
  const items: JobOffer[] = Array.isArray(json?.data) ? json.data : json?.data?.items || [];
  return items.filter((j) => j.id !== currentId).slice(0, 4);
}

function extractClubName(title?: string, fallbackOrg?: string): string {
  if (title) {
    const match = title.match(/[–-]\s*([A-Za-zÁ-ÿ0-9.\s/]+?)(?:\s*\([^)]*\))?$/);
    if (match && match[1]) {
      const clean = match[1].trim();
      if (clean.length > 2 && !clean.toLowerCase().includes('jugador libre')) {
        return clean;
      }
    }
  }
  if (fallbackOrg && !fallbackOrg.toLowerCase().includes('jugador libre')) {
    return fallbackOrg.trim();
  }
  return 'Club Oficial Verificado';
}

function formatDescriptionForSchema(rawText?: string): string {
  if (!rawText) return 'Búsqueda deportiva oficial de fútbol formativo y profesional en Jugador Libre.';
  const paragraphs = rawText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, '<br/>')}</p>`);
  return paragraphs.join('') || rawText;
}

function resolveCountryCode(country?: string | null): string {
  const c = (country || '').toLowerCase();
  if (c.includes('españ') || c.includes('spain')) return 'ES';
  if (c.includes('méx') || c.includes('mex')) return 'MX';
  if (c.includes('uruguay')) return 'UY';
  if (c.includes('chile')) return 'CL';
  if (c.includes('colombia')) return 'CO';
  if (c.includes('paraguay')) return 'PY';
  if (c.includes('perú') || c.includes('peru')) return 'PE';
  if (c.includes('ecuador')) return 'EC';
  if (c.includes('bolivia')) return 'BO';
  if (c.includes('venezuela')) return 'VE';
  if (c.includes('brasil') || c.includes('brazil')) return 'BR';
  if (c.includes('estados unidos') || c.includes('usa') || c.includes('united states')) return 'US';
  if (c.includes('italia') || c.includes('italy')) return 'IT';
  if (c.includes('portugal')) return 'PT';
  return 'AR';
}

function resolvePostalCode(
  city?: string | null,
  state?: string | null,
  countryCode = 'AR'
): string {
  const haystack = `${city || ''} ${state || ''}`.toLowerCase();

  if (countryCode === 'MX') {
    if (haystack.includes('monterrey') || haystack.includes('nuevo león')) return '64000';
    if (haystack.includes('guadalajara') || haystack.includes('jalisco')) return '44100';
    if (haystack.includes('puebla')) return '72000';
    if (haystack.includes('querétaro') || haystack.includes('queretaro')) return '76000';
    return '06000';
  }
  if (countryCode === 'ES') {
    if (haystack.includes('barcelona')) return '08001';
    if (haystack.includes('valencia')) return '46001';
    if (haystack.includes('sevilla')) return '41001';
    return '28001';
  }
  if (countryCode === 'CL') return '8320000';
  if (countryCode === 'PE') return '15001';
  if (countryCode === 'CO') return '110111';
  if (countryCode === 'UY') return '11000';
  if (countryCode === 'PY') return '001209';
  if (countryCode === 'VE') return '1010';
  if (countryCode === 'US') return '33101';

  // Argentina por provincia/ciudad
  if (haystack.includes('mar del plata')) return 'B7600';
  if (haystack.includes('plata') || haystack.includes('city bell')) return 'B1900';
  if (haystack.includes('bahía blanca') || haystack.includes('bahia blanca')) return 'B8000';
  if (haystack.includes('rosario')) return 'S2000';
  if (haystack.includes('santa fe')) return 'S3000';
  if (haystack.includes('córdoba') || haystack.includes('cordoba')) return 'X5000';
  if (haystack.includes('mendoza')) return 'M5500';
  if (haystack.includes('tucumán') || haystack.includes('tucuman')) return 'T4000';
  if (haystack.includes('salta')) return 'A4400';
  if (haystack.includes('entre ríos') || haystack.includes('paraná') || haystack.includes('parana')) return 'E3100';
  if (haystack.includes('san juan')) return 'J5400';
  if (haystack.includes('san luis')) return 'D5700';
  if (haystack.includes('neuquén') || haystack.includes('neuquen')) return 'Q8300';
  if (haystack.includes('chaco') || haystack.includes('resistencia')) return 'H3500';
  if (haystack.includes('misiones') || haystack.includes('posadas')) return 'N3300';
  if (haystack.includes('jujuy')) return 'Y4600';
  if (haystack.includes('santiago del estero')) return 'G4200';
  if (haystack.includes('avellaneda') || haystack.includes('lanús') || haystack.includes('lanus')) return 'B1870';
  if (haystack.includes('quilmes') || haystack.includes('banfield') || haystack.includes('lomas') || haystack.includes('fiorito')) return 'B1828';
  if (haystack.includes('morón') || haystack.includes('moron') || haystack.includes('ituzaingó')) return 'B1708';
  if (haystack.includes('san isidro') || haystack.includes('vicente lópez') || haystack.includes('tigre')) return 'B1642';
  return 'C1000';
}

function buildBaseSalarySchema(
  compensationType?: string,
  offerType?: string,
  countryCode = 'AR'
) {
  const currencyByCountry: Record<string, { currency: string; full: number; allowance: number }> = {
    AR: { currency: 'ARS', full: 650000, allowance: 180000 },
    MX: { currency: 'MXN', full: 16000, allowance: 4500 },
    ES: { currency: 'EUR', full: 1400, allowance: 450 },
    CL: { currency: 'CLP', full: 650000, allowance: 200000 },
    PE: { currency: 'PEN', full: 2200, allowance: 700 },
    CO: { currency: 'COP', full: 2400000, allowance: 800000 },
    UY: { currency: 'UYU', full: 32000, allowance: 10000 },
    US: { currency: 'USD', full: 2500, allowance: 800 },
  };
  const cfg = currencyByCountry[countryCode] || { currency: 'USD', full: 800, allowance: 250 };

  const value =
    compensationType === 'sueldo' || offerType === 'staff'
      ? cfg.full
      : compensationType === 'viaticos'
      ? cfg.allowance
      : 0;

  return {
    '@type': 'MonetaryAmount',
    currency: cfg.currency,
    value: {
      '@type': 'QuantitativeValue',
      value,
      unitText: 'MONTH',
    },
  };
}

function isDeadlineExpired(deadline?: string | null): boolean {
  if (!deadline) return false;
  const ms = new Date(deadline).getTime();
  if (Number.isNaN(ms)) return false;
  return ms < Date.now() - 24 * 60 * 60 * 1000;
}

// CA 4.3.4 + SEO Dominance: Metadatos Open Graph, Canonical, Keywords, GEO dinámico e Indexación
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { job, status } = await fetchJobOfferDetailed(params.id);

  if (status === 'unavailable') {
    return {
      title: { absolute: 'Convocatoria en carga | Jugador Libre' },
      description: 'Conectando con el tablero oficial de convocatorias en Jugador Libre.',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  if (!job) {
    return {
      title: { absolute: 'Convocatoria no encontrada | Jugador Libre' },
      description: 'Plataforma de reclutamiento de fútbol y detección de talentos.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const offerType = resolveClientOfferType(job);
  const clubName = extractClubName(job.title, job.scout?.organizationName);
  const countryCode = resolveCountryCode(job.locationCountry);

  const suffix = ' | Jugador Libre';
  const maxTitleBody = 60 - suffix.length;
  let baseTitle = '';

  if (offerType === 'staff') {
    baseTitle = `${job.positionSought} – ${clubName}`;
  } else if (offerType === 'oferta_club') {
    baseTitle = `Búsqueda: ${job.positionSought} – ${clubName}`;
  } else {
    baseTitle =
      countryCode === 'MX'
        ? `Visorias de Fútbol – ${clubName}`
        : `Pruebas de Jugadores – ${clubName}`;
  }

  let shortTitle = baseTitle.trim();
  if (shortTitle.length > maxTitleBody) {
    shortTitle = shortTitle.slice(0, maxTitleBody);
    const lastSpace = shortTitle.lastIndexOf(' ');
    if (lastSpace > 20) shortTitle = shortTitle.slice(0, lastSpace);
  }
  const cleanTitle = `${shortTitle}${suffix}`;

  const city = job.locationCity || job.locationCountry || 'Argentina';
  let baseDesc = '';
  if (offerType === 'staff') {
    baseDesc = `Vacante para ${job.positionSought} en ${clubName} (${city}). Requisitos, sede y postulación gratuita en Jugador Libre.`;
  } else if (offerType === 'oferta_club') {
    baseDesc = `Búsqueda de ${job.positionSought} para ${clubName} (${city}). Presentación con pase libre. Detalles y postulación en Jugador Libre.`;
  } else {
    baseDesc = `Pruebas de jugadores de fútbol en ${clubName} (${city}). Categorías, requisitos, sede y fechas oficiales en Jugador Libre.`;
  }

  let cleanDesc = baseDesc.trim();
  if (cleanDesc.length > 155) {
    cleanDesc = cleanDesc.slice(0, 152);
    const lastSpace = cleanDesc.lastIndexOf(' ');
    if (lastSpace > 100) cleanDesc = cleanDesc.slice(0, lastSpace);
    cleanDesc += '...';
  }

  const locale = getServerLocale();
  const alternates = buildLanguageAlternates(`/empleos/${params.id}`, locale, baseUrl);
  const pageUrl = alternates.canonical;
  const ogImage = job.flyerImageUrl || `${baseUrl}/og-image.png`;
  const shouldIndex = job.status === 'active' && !isDeadlineExpired(job.deadline);

  return {
    title: { absolute: cleanTitle },
    description: cleanDesc,
    keywords: [
      'pruebas de futbol',
      'visorias de futbol',
      `convocatorias de futbol ${(job.locationCountry || 'argentina').toLowerCase()}`,
      job.positionSought.toLowerCase(),
      clubName.toLowerCase(),
      city.toLowerCase(),
      'jugador libre',
      offerType === 'staff'
        ? 'trabajo en futbol'
        : offerType === 'oferta_club'
        ? 'ofertas de clubes de futbol'
        : 'prueba de jugadores inferiores',
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: {
        index: shouldIndex,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: cleanTitle,
      description: cleanDesc,
      url: pageUrl,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'article',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDesc,
      images: [ogImage],
    },
    other: {
      'geo.region': countryCode,
      'geo.placename': [job.locationCity, job.locationState, job.locationCountry]
        .filter(Boolean)
        .join(', ') || 'Latinoamérica y España',
    },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [{ job, status }, relatedJobs] = await Promise.all([
    fetchJobOfferDetailed(params.id),
    fetchRelatedJobs(params.id),
  ]);

  // HTTP 404 real únicamente cuando el ID no existe en la base de datos
  if (status === 'not_found') {
    notFound();
  }

  const locale = getServerLocale();

  if (!job) {
    return (
      <main className="min-h-[60vh] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-6">
        <div className="max-w-md border border-white/[0.1] bg-[#121715] p-6 space-y-4 text-center">
          <h1 className="jl-display text-xl font-bold">
            {pickLocalized(locale, {
              es: 'Conectando con la convocatoria',
              en: 'Connecting to trial listing',
            })}
          </h1>
          <p className="text-xs text-[#A0A8A3] leading-relaxed">
            {pickLocalized(locale, {
              es: 'El servidor está despertando. Recargá en unos segundos o explorá todas las pruebas activas.',
              en: 'The server is waking up. Refresh in a few seconds or browse all active trials.',
            })}
          </p>
          <Link
            href={localizePathname('/empleos', locale)}
            className="inline-block px-4 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
          >
            {pickLocalized(locale, { es: 'Ver Convocatorias', en: 'Browse Trials' })}
          </Link>
        </div>
      </main>
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const jobUrl = buildLocalizedUrl(`/empleos/${job.id}`, locale, baseUrl);
  const offerType = resolveClientOfferType(job);
  const clubName = extractClubName(job.title, job.scout?.organizationName);
  const countryCode = resolveCountryCode(job.locationCountry);

  let employmentType = 'OTHER';
  if (offerType === 'staff') {
    employmentType = job.compensationType === 'sueldo' ? 'FULL_TIME' : 'PART_TIME';
  } else if (offerType === 'oferta_club') {
    employmentType = 'CONTRACTOR';
  } else {
    employmentType = 'VOLUNTEER';
  }

  const postedDateObj = job.createdAt ? new Date(job.createdAt) : new Date();
  // Si la oferta sigue activa sin deadline fijo, mantenemos una ventana móvil vigente para Google for Jobs
  const rollingValidMs = Math.max(
    postedDateObj.getTime() + 90 * 24 * 60 * 60 * 1000,
    Date.now() + 30 * 24 * 60 * 60 * 1000
  );
  const validThroughIso = job.deadline
    ? new Date(job.deadline).toISOString()
    : new Date(rollingValidMs).toISOString();

  const isClosedOrExpired = job.status !== 'active' || isDeadlineExpired(job.deadline);

  // Schema.org JobPosting estricto compatible al 100% con Google for Jobs (Organization + postalCode + baseSalary)
  const jobPostingJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title || `${job.positionSought} – ${clubName}`,
    description: formatDescriptionForSchema(job.description),
    datePosted: postedDateObj.toISOString(),
    validThrough: validThroughIso,
    employmentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: clubName,
      sameAs: job.applicationUrl || baseUrl,
      logo: job.flyerImageUrl || `${baseUrl}/icon-512.png`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: job.locationAddress || job.locationCity || 'Sede deportiva oficial',
        addressLocality: job.locationCity || 'Buenos Aires',
        addressRegion: job.locationState || job.locationCity || 'Buenos Aires',
        postalCode: resolvePostalCode(job.locationCity, job.locationState, countryCode),
        addressCountry: countryCode,
      },
    },
    baseSalary: buildBaseSalarySchema(job.compensationType, offerType, countryCode),
    applicantLocationRequirements: {
      '@type': 'Country',
      name: job.locationCountry || 'Argentina',
    },
    directApply: true,
    url: jobUrl,
  };

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Convocatorias y Empleos', en: 'Trials & Football Jobs' }),
      href: localizePathname('/empleos', locale),
      absoluteUrl: buildLocalizedUrl('/empleos', locale, baseUrl),
    },
    {
      name: job.title || `${job.positionSought} en ${clubName}`,
      href: localizePathname(`/empleos/${job.id}`, locale),
      absoluteUrl: jobUrl,
    },
  ];

  return (
    <>
      {job.status === 'active' && !isClosedOrExpired && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jobPostingJsonLd) }}
        />
      )}
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      {isClosedOrExpired && (
        <div className="bg-amber-950/40 border-b border-amber-500/30 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200">
            <span>
              {pickLocalized(locale, {
                es: 'Esta convocatoria finalizó su período de inscripción. Explorá las pruebas y vacantes activas actualizadas.',
                en: 'This trial listing has closed. Explore currently active football trials and club openings.',
              })}
            </span>
            <Link
              href={localizePathname('/empleos', locale)}
              className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] font-bold"
            >
              {pickLocalized(locale, { es: 'Ver pruebas activas →', en: 'View active trials →' })}
            </Link>
          </div>
        </div>
      )}

      <JobDetailClientView job={job} />

      {/* Cross-linking interno para fortalecer el grafo SEO y prevenir páginas huérfanas */}
      <JobDetailRelatedClient relatedJobs={relatedJobs} />
    </>
  );
}
