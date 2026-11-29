import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { EmpleosExploradorClient } from './EmpleosExploradorClient';
import { JobOffer } from '../../types/job';

export const metadata: Metadata = {
  title: {
    absolute: 'Convocatorias y Pruebas de Fútbol | Jugador Libre',
  },
  description:
    'Pruebas abiertas de jugadores de AFA, ofertas directas de clubes por posición y empleos para Staff Técnico (DT, PF, Kinesiología) en Argentina. Postulate gratis.',
  alternates: {
    canonical: 'https://jugadorlibre.com/empleos',
    languages: {
      'es-AR': 'https://jugadorlibre.com/empleos',
      es: 'https://jugadorlibre.com/empleos',
      en: 'https://jugadorlibre.com/empleos?lang=en',
      'x-default': 'https://jugadorlibre.com/empleos',
    },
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
    title: 'Convocatorias, Pruebas y Empleos de Fútbol | Jugador Libre',
    description:
      'Pruebas abiertas de jugadores de AFA, ofertas directas de clubes por posición y empleos para Staff Técnico (DT, PF, Kinesiología) en Argentina. Postulate gratis.',
    url: 'https://jugadorlibre.com/empleos',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: 'https://jugadorlibre.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Convocatorias, Pruebas y Empleos de Fútbol | Jugador Libre',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Convocatorias, Pruebas y Empleos de Fútbol | Jugador Libre',
    description:
      'Pruebas abiertas de jugadores de AFA, ofertas directas de clubes por posición y empleos para Staff Técnico en Argentina.',
    images: ['https://jugadorlibre.com/og-image.png'],
  },
};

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
      <EmpleosExploradorClient initialJobs={jobs} totalJobsCount={total} />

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
