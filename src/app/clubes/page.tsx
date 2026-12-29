import React from 'react';
import { Metadata } from 'next';
import { ClubesDirectoryClient, PublicClubItem } from './ClubesDirectoryClient';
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

export const dynamic = 'force-dynamic';

async function fetchInitialClubs(): Promise<{ items: PublicClubItem[]; total: number }> {
  const json = await fetchApiFromServer<{
    data?: PublicClubItem[];
    total?: number;
  }>('/scouts/directory?limit=60');
  const items = Array.isArray(json?.data) ? json!.data! : [];
  return {
    items,
    total: typeof json?.total === 'number' ? json.total : items.length,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/clubes', locale);
  const title = pickLocalized(locale, {
    es: 'Directorio de Clubes de Fútbol, Academias y Agencias Registradas',
    en: 'Registered Football Clubs, Academies & Scouting Agencies Directory',
  });
  const description = pickLocalized(locale, {
    es: 'Conocé los clubes de fútbol, academias formativas y agencias de representación registradas en Jugador Libre, sus categorías competitivas y convocatorias activas.',
    en: 'Explore verified football clubs, youth academies, and scouting agencies registered on Jugador Libre, including their competition tiers and open trials.',
  });

  return {
    title,
    description,
    keywords: [
      'clubes de futbol registrados',
      'academias de futbol captacion',
      'agencias de scouting futbol',
      'directorio clubes jugador libre',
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
  };
}

export default async function ClubesDirectoryPage() {
  const locale = getServerLocale();
  const isEn = locale === 'en';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const { items, total } = await fetchInitialClubs();

  const tx = (es: string, en: string) => (isEn ? en : es);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: tx(
      'Directorio Oficial de Clubes, Academias y Agencias — Jugador Libre',
      'Official Clubs, Academies & Scouting Agencies Directory — Jugador Libre'
    ),
    numberOfItems: items.length,
    itemListElement: items.slice(0, 30).map((club, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'SportsOrganization',
        name: club.organizationName,
        sport: 'Soccer',
        url: buildLocalizedUrl(`/club/${club.id}`, locale, baseUrl),
        location: {
          '@type': 'Place',
          name: [club.city, club.country].filter(Boolean).join(', '),
        },
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        <BreadcrumbTrail
          items={[
            {
              name: tx('Inicio', 'Home'),
              href: localizePathname('/', locale),
              absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
            },
            {
              name: tx('Clubes y Academias', 'Clubs & Academies'),
              href: localizePathname('/clubes', locale),
              absoluteUrl: buildLocalizedUrl('/clubes', locale, baseUrl),
            },
          ]}
        />
      </div>

      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-8">
          <span className="text-xs font-medium text-[#A0A8A3] block mb-2">
            {tx(
              'Red institucional · Clubes, academias y captadores',
              'Institutional Network · Clubs, Academies & Talent Scouts'
            )}
          </span>
          <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-[#ECEAE4]">
            {tx(
              'Clubes, academias y agencias en Jugador Libre',
              'Clubs, Academies & Agencies on Jugador Libre'
            )}
          </h1>
          <p className="text-sm sm:text-base text-[#A0A8A3] mt-3 max-w-2xl leading-relaxed">
            {tx(
              'Instituciones deportivas que utilizan Jugador Libre para publicar pruebas abiertas, buscar futbolistas libres e incorporar profesionales de cuerpo técnico.',
              'Football organizations using Jugador Libre to post open trials, scout free-agent players, and recruit coaching staff specialists.'
            )}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <ClubesDirectoryClient initialClubs={items} initialTotal={total} />
      </main>
    </div>
  );
}
