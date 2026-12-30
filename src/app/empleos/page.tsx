import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { EmpleosExploradorClient } from './EmpleosExploradorClient';
import { JobOffer } from '../../types/job';
import { GEO_COUNTRIES } from '../../data/geo-countries';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import { safeJsonLd } from '../../lib/json-ld';
import { fetchApiFromServer } from '../../lib/server-fetch';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';
import { localizePathname } from '../../i18n/types';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/empleos', locale);
  const title = pickLocalized(locale, {
    es: 'Pruebas de Fútbol, Convocatorias y Empleo en Clubes 2027 | Jugador Libre',
    en: 'Football Trials, Club Offers & Coaching Jobs 2027 | Jugador Libre',
  });
  const description = pickLocalized(locale, {
    es: 'Pruebas abiertas de fútbol masculino y femenino, visorías, ofertas de clubes y vacantes de Staff (DT, PF, Nutricionista, Utilero). Postulate gratis.',
    en: 'Open men’s and women’s football trials, direct club player openings, and coaching staff vacancies (Coach, Nutritionist, Fitness, Kit Manager). Apply free.',
  });

  return {
    title: { absolute: title },
    description,
    keywords: [
      'pruebas de futbol 2027',
      'visorias de futbol',
      'convocatorias de futbol',
      'ofertas de clubes de futbol',
      'trabajo nutricionista deportivo',
      'empleo entrenador de futbol',
      'trabajo utilero futbol',
      'pruebas futbol femenino',
    ],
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

async function fetchInitialJobs(): Promise<{ jobs: JobOffer[]; total: number }> {
  const json = await fetchApiFromServer<{
    data?: JobOffer[] | { items?: JobOffer[] };
    total?: number;
  }>('/jobs?limit=250&status=active');
  if (!json) return { jobs: [], total: 0 };

  const items: JobOffer[] = Array.isArray(json?.data) ? json.data : json?.data?.items || [];
  return { jobs: items, total: json?.total || items.length };
}

export default async function EmpleosPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const { jobs, total } = await fetchInitialJobs();

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Convocatorias y Pruebas', en: 'Trials & Football Jobs' }),
      href: localizePathname('/empleos', locale),
      absoluteUrl: buildLocalizedUrl('/empleos', locale, baseUrl),
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: pickLocalized(locale, {
          es: '¿Cómo postularse gratis a pruebas de fútbol y convocatorias de clubes?',
          en: 'How do I apply for free to open football trials and club openings?',
        }),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pickLocalized(locale, {
            es: 'Registrate gratis en Jugador Libre, completá tu ficha técnica con posición, altura, pie hábil y video de jugadas, y presioná Postularme en cualquier convocatoria abierta de clubes o vacante de cuerpo técnico.',
            en: 'Register for free on Jugador Libre, complete your digital profile with position, biometrics, and highlight video, and click Apply on any open club trial or coaching vacancy.',
          }),
        },
      },
      {
        '@type': 'Question',
        name: pickLocalized(locale, {
          es: '¿Qué vacantes de Cuerpo Técnico y Staff Deportivo se publican?',
          en: 'What coaching staff and sports medicine vacancies are listed?',
        }),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pickLocalized(locale, {
            es: 'Los clubes y academias publican búsquedas para Director Técnico, Preparador Físico, Entrenador de Arqueros, Nutricionista Deportivo, Kinesiólogo, Médico, Analista de Video y Utilero.',
            en: 'Verified clubs and academies publish vacancies for Head Coaches, Fitness Trainers, Goalkeeper Coaches, Sports Nutritionists, Physiotherapists, Video Analysts, and Kit Managers.',
          }),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <BreadcrumbTrail items={breadcrumbItems} />
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#8A948E]">
            <span>{pickLocalized(locale, { es: 'Por país:', en: 'By country:' })}</span>
            {GEO_COUNTRIES.map((c) => (
              <Link
                key={c.slug}
                href={localizePathname(`/pruebas/${c.slug}`, locale)}
                className="hover:text-[#22C55E] transition-colors"
              >
                {c.isoRegion}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <EmpleosExploradorClient initialJobs={jobs.slice(0, 15)} totalJobsCount={total} />
      </Suspense>

      {/* Semantic Crawlable Fallback List to eliminate orphan pages in search engines */}
      <nav aria-label="Directorio de Convocatorias Oficiales" className="sr-only">
        <h2>Listado de pruebas, ofertas de clubes y vacantes de staff activas</h2>
        <ul>
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={localizePathname(`/empleos/${job.id}`, locale)}>
                {job.title || `${job.positionSought} en ${job.locationCity}, ${job.locationCountry}`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
