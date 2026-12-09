import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { EmpleosExploradorClient } from './EmpleosExploradorClient';
import { JobOffer } from '../../types/job';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/empleos', locale);
  const title = pickLocalized(locale, {
    es: 'Convocatorias y Pruebas de Fútbol | Jugador Libre',
    en: 'Football Trials, Club Offers & Coaching Jobs | Jugador Libre',
  });
  const description = pickLocalized(locale, {
    es: 'Pruebas abiertas de jugadores de fútbol, ofertas directas de clubes por posición y empleos para Staff Técnico (DT, PF, Kinesiología). Postulate gratis.',
    en: 'Open football trials, direct club player openings by position, and coaching staff vacancies (Head Coach, Fitness, Analyst). Apply for free.',
  });

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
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
          url: 'https://jugadorlibre.com/og-image.png',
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
      images: ['https://jugadorlibre.com/og-image.png'],
    },
  };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchInitialJobs(): Promise<{ jobs: JobOffer[]; total: number }> {
  const candidateUrls = [
    `${API_BASE_URL}/jobs?limit=250&status=active`,
    'http://127.0.0.1:4000/api/jobs?limit=250&status=active',
    'https://api.jugadorlibre.com/api/jobs?limit=250&status=active',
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
          return { jobs: items, total: json?.total || items.length };
        }
      }
    } catch {
      // Intentar siguiente fallback
    }
  }

  return { jobs: [], total: 0 };
}

export default async function EmpleosPage() {
  const { jobs, total } = await fetchInitialJobs();

  return (
    <>
      <Suspense fallback={null}>
        <EmpleosExploradorClient initialJobs={jobs} totalJobsCount={total} />
      </Suspense>

      {/* Semantic Crawlable Fallback List to eliminate orphan pages in search engines */}
      <nav aria-label="Directorio de Convocatorias Oficiales" className="sr-only">
        <h2>Listado de pruebas, ofertas de clubes y vacantes de staff activas</h2>
        <ul>
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={`/empleos/${job.id}`}>
                {job.title || `${job.positionSought} en ${job.locationCity}, ${job.locationCountry}`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
