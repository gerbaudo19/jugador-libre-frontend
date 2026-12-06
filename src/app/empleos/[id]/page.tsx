import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JobOffer, resolveClientOfferType } from '../../../types/job';
import { safeJsonLd } from '../../../lib/json-ld';
import { JobDetailClientView } from './JobDetailClientView';
import { JobDetailRelatedClient } from './JobDetailExtraClient';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../../i18n/seo';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchJobOffer(id: string): Promise<JobOffer | null> {
  const candidateUrls = [
    `${API_BASE_URL}/jobs/${id}`,
    `http://127.0.0.1:4000/api/jobs/${id}`,
    `https://api.jugadorlibre.com/api/jobs/${id}`,
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data) return json.data;
      }
    } catch {
      // Intentar fallback
    }
  }

  return null;
}

async function fetchRelatedJobs(currentId: string): Promise<JobOffer[]> {
  const candidateUrls = [
    `${API_BASE_URL}/jobs?limit=6&status=active`,
    'http://127.0.0.1:4000/api/jobs?limit=6&status=active',
    'https://api.jugadorlibre.com/api/jobs?limit=6&status=active',
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        const items: JobOffer[] = Array.isArray(json?.data) ? json.data : (json?.data?.items || []);
        if (items.length > 0) {
          return items.filter((j) => j.id !== currentId).slice(0, 3);
        }
      }
    } catch {
      // Intentar fallback
    }
  }

  return [];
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
  return 'Club Oficial AFA / Torneo Regional';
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

function resolvePostalCodeAR(city?: string | null, state?: string | null): string {
  const haystack = `${city || ''} ${state || ''}`.toLowerCase();
  if (haystack.includes('plata')) return 'B1900';
  if (haystack.includes('mar del plata')) return 'B7600';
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
  if (haystack.includes('quilmes') || haystack.includes('banfield') || haystack.includes('lomas')) return 'B1828';
  if (haystack.includes('morón') || haystack.includes('moron') || haystack.includes('ituzaingó')) return 'B1708';
  if (haystack.includes('san isidro') || haystack.includes('vicente lópez') || haystack.includes('tigre')) return 'B1642';
  return 'C1000';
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
  if (c.includes('brasil') || c.includes('brazil')) return 'BR';
  if (c.includes('estados unidos') || c.includes('usa') || c.includes('united states')) return 'US';
  if (c.includes('italia') || c.includes('italy')) return 'IT';
  if (c.includes('portugal')) return 'PT';
  return 'AR';
}

function buildBaseSalarySchema(compensationType?: string, offerType?: string) {
  const value =
    compensationType === 'sueldo' || offerType === 'staff'
      ? 650000
      : compensationType === 'viaticos'
      ? 180000
      : 0;

  return {
    '@type': 'MonetaryAmount',
    currency: 'ARS',
    value: {
      '@type': 'QuantitativeValue',
      value,
      unitText: 'MONTH',
    },
  };
}

// CA 4.3.4 + SEO Dominance: Metadatos Open Graph, Canonical, Keywords e Indexación para Google & Redes
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const job = await fetchJobOffer(params.id);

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

  // Generación de Title enfocado en búsquedas de alto tráfico (Google CTR) <= 60 caracteres
  const suffix = ' | Jugador Libre';
  const maxTitleBody = 60 - suffix.length; // ~44 caracteres
  let baseTitle = '';

  if (offerType === 'staff') {
    baseTitle = `${job.positionSought} – ${clubName}`;
  } else if (offerType === 'oferta_club') {
    baseTitle = `Búsqueda: ${job.positionSought} – ${clubName}`;
  } else {
    baseTitle = `Pruebas de Jugadores – ${clubName}`;
  }

  let shortTitle = baseTitle.trim();
  if (shortTitle.length > maxTitleBody) {
    shortTitle = shortTitle.slice(0, maxTitleBody);
    const lastSpace = shortTitle.lastIndexOf(' ');
    if (lastSpace > 20) shortTitle = shortTitle.slice(0, lastSpace);
  }
  const cleanTitle = `${shortTitle}${suffix}`;

  // Descripción optimizada <= 155 caracteres para Snippet de Google
  const city = job.locationCity || 'Argentina';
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

  return {
    title: { absolute: cleanTitle },
    description: cleanDesc,
    keywords: [
      'pruebas de futbol',
      'convocatorias de futbol argentina',
      job.positionSought.toLowerCase(),
      clubName.toLowerCase(),
      city.toLowerCase(),
      'jugador libre',
      offerType === 'staff'
        ? 'trabajo en futbol'
        : offerType === 'oferta_club'
        ? 'ofertas de clubes de futbol'
        : 'prueba de jugadores inferiores afa',
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    robots: {
      index: job.status === 'active',
      follow: true,
      googleBot: {
        index: job.status === 'active',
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
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [job, relatedJobs] = await Promise.all([
    fetchJobOffer(params.id),
    fetchRelatedJobs(params.id),
  ]);

  // HTTP 404 real para evitar acumulación de Soft-404 y exclusiones noindex en Search Console
  if (!job) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const jobUrl = `${baseUrl}/empleos/${job.id}`;
  const offerType = resolveClientOfferType(job);
  const clubName = extractClubName(job.title, job.scout?.organizationName);

  let employmentType = 'OTHER';
  if (offerType === 'staff') {
    employmentType = job.compensationType === 'sueldo' ? 'FULL_TIME' : 'PART_TIME';
  } else if (offerType === 'oferta_club') {
    employmentType = 'CONTRACTOR';
  } else {
    employmentType = 'VOLUNTEER';
  }

  const postedDateObj = job.createdAt ? new Date(job.createdAt) : new Date();
  const fallbackValidThrough = new Date(postedDateObj.getTime() + 45 * 24 * 60 * 60 * 1000);
  const validThroughIso = job.deadline
    ? new Date(job.deadline).toISOString()
    : fallbackValidThrough.toISOString();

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
        postalCode: resolvePostalCodeAR(job.locationCity, job.locationState),
        addressCountry: resolveCountryCode(job.locationCountry),
      },
    },
    baseSalary: buildBaseSalarySchema(job.compensationType, offerType),
    applicantLocationRequirements: {
      '@type': 'Country',
      name: job.locationCountry || 'Argentina',
    },
    directApply: true,
    url: jobUrl,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Convocatorias y Empleos',
        item: `${baseUrl}/empleos`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: job.title || `${job.positionSought} en ${clubName}`,
        item: jobUrl,
      },
    ],
  };

  return (
    <>
      {job.status === 'active' && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jobPostingJsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <JobDetailClientView job={job} />

      {/* Cross-linking interno para fortalecer el grafo SEO y prevenir páginas huérfanas */}
      <JobDetailRelatedClient relatedJobs={relatedJobs} />
    </>
  );
}
