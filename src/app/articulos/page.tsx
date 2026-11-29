import { safeJsonLd } from '../../lib/json-ld';
import { Metadata } from 'next';
import { ARTICLES } from '../../data/articles';
import { ArticulosExplorerClient } from './ArticulosExplorerClient';

export const metadata: Metadata = {
  title: 'Guías y Artículos de Fútbol',
  description:
    'Guías para futbolistas y clubes: preparación para pruebas de AFA, ficha técnica digital, pases libres y scouting deportivo.',
  keywords: [
    'articulos de futbol',
    'guias de futbol',
    'pruebas de futbol',
    'como quedar en un club',
    'cv de futbolista',
    'ficha tecnica futbol',
    'scouting deportivo',
    'quede libre de inferiores',
  ],
  alternates: {
    canonical: 'https://jugadorlibre.com/articulos',
    languages: {
      'es-AR': 'https://jugadorlibre.com/articulos',
      es: 'https://jugadorlibre.com/articulos',
      en: 'https://jugadorlibre.com/articulos?lang=en',
      'x-default': 'https://jugadorlibre.com/articulos',
    },
  },
  openGraph: {
    title: 'Artículos y Guías de Fútbol | Jugador Libre',
    description:
      'Guías oficiales para futbolistas, familias y clubes: cómo prepararse para una prueba de AFA, armar tu CV deportivo y scouting.',
    url: 'https://jugadorlibre.com/articulos',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Artículos y Guías de Fútbol | Jugador Libre',
    description:
      'Guías oficiales para futbolistas, familias y clubes: pruebas de AFA, CV deportivo y captación.',
  },
};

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
