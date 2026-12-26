import { safeJsonLd } from '../../lib/json-ld';
import { Metadata } from 'next';
import { ARTICLES } from '../../data/articles';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import { ArticulosExplorerClient } from './ArticulosExplorerClient';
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
  const alternates = buildLanguageAlternates('/articulos', locale);
  const title = pickLocalized(locale, {
    es: 'Guías de Pruebas de Fútbol, Pase Libre y Scouting 2027',
    en: 'Football Trial Guides, Free Agency & Scouting Articles 2027',
  });
  const description = pickLocalized(locale, {
    es: 'Guías prácticas 2027 para futbolistas, jugadoras y cuerpo técnico: pruebas AFA, visorías Liga MX, captación RFEF España, CV deportivo y pase libre.',
    en: 'Practical 2027 guides for players and coaching staff: football trials in Argentina, Mexico, and Spain, digital player CV, free agency, and scouting.',
  });

  return {
    title,
    description,
    keywords: [
      'articulos de futbol',
      'guias de futbol',
      'pruebas de futbol 2027',
      'visorias de futbol',
      'football trials guide',
      'player cv football',
      'scouting deportivo',
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title: `${title} | Jugador Libre`,
      description,
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Jugador Libre`,
      description,
    },
  };
}

export default function ArticulosPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Guías y Artículos', en: 'Guides & Articles' }),
      href: localizePathname('/articulos', locale),
      absoluteUrl: buildLocalizedUrl('/articulos', locale, baseUrl),
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pickLocalized(locale, {
      es: 'Artículos y Guías de Fútbol — Jugador Libre',
      en: 'Football Trial & Scouting Guides — Jugador Libre',
    }),
    description: pickLocalized(locale, {
      es: 'Guías completas para futbolistas libres, jugadoras, familias y cuerpo técnico.',
      en: 'Comprehensive guides for free-agent players, women footballers, families, and coaching staff.',
    }),
    url: buildLocalizedUrl('/articulos', locale, baseUrl),
    hasPart: ARTICLES.map((art) => ({
      '@type': 'Article',
      headline: art.title,
      description: art.description,
      url: buildLocalizedUrl(`/articulos/${art.slug}`, locale, baseUrl),
      datePublished: art.publishedAt,
      author: {
        '@type': 'Organization',
        name: 'Jugador Libre',
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-16 sm:py-24">
        <ArticulosExplorerClient initialArticles={ARTICLES} />
      </div>
    </>
  );
}
