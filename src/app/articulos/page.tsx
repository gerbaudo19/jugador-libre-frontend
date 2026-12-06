import { safeJsonLd } from '../../lib/json-ld';
import { Metadata } from 'next';
import { ARTICLES } from '../../data/articles';
import { ArticulosExplorerClient } from './ArticulosExplorerClient';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/articulos', locale);
  const title = pickLocalized(locale, {
    es: 'Guías y Artículos de Fútbol',
    en: 'Football Guides & Scouting Articles',
  });
  const description = pickLocalized(locale, {
    es: 'Guías para futbolistas y clubes: preparación para pruebas de AFA, ficha técnica digital, pases libres y scouting deportivo.',
    en: 'Practical guides for players and clubs: preparing for football trials, building a digital player CV, free agency, and scouting.',
  });

  return {
    title,
    description,
    keywords: [
      'articulos de futbol',
      'guias de futbol',
      'pruebas de futbol',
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
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Artículos y Guías de Fútbol — Jugador Libre',
    description:
      'Guías completas para futbolistas libres, familias y clubes: pruebas de AFA, CV deportivo, scouting y pases libres.',
    url: 'https://jugadorlibre.com/articulos',
    hasPart: ARTICLES.map((art) => ({
      '@type': 'Article',
      headline: art.title,
      description: art.description,
      url: `https://jugadorlibre.com/articulos/${art.slug}`,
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

      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-16 sm:py-24">
        <ArticulosExplorerClient initialArticles={ARTICLES} />
      </div>
    </>
  );
}
