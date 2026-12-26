import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { JugadoresClientView } from '../jugadores/JugadoresClientView';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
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
  const alternates = buildLanguageAlternates('/jugadoras', locale);
  const title = pickLocalized(locale, {
    es: 'Jugadoras Libres de Fútbol Femenino: Fichas y Videos',
    en: 'Free Agent Women Footballers: Profiles & Highlight Videos',
  });
  const description = pickLocalized(locale, {
    es: 'Directorio oficial de jugadoras libres de fútbol femenino con fichas técnicas, videos de jugadas, posición, estatura y contacto directo para clubes.',
    en: 'Official directory of free-agent women’s football players with highlight videos, position, height, preferred foot, and direct club scouting access.',
  });

  return {
    title,
    description,
    keywords: [
      'jugadoras libres',
      'futbol femenino pruebas',
      'futbolistas femeninas libres',
      'scouting futbol femenino',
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

interface DirectoryPlayerSummary {
  id: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  primary_position?: string;
  current_city?: string;
}

async function fetchInitialFemalePlayersForSeo(): Promise<DirectoryPlayerSummary[]> {
  const json = await fetchApiFromServer<{
    data?: DirectoryPlayerSummary[] | { items?: DirectoryPlayerSummary[] };
  }>('/players/directory?isStaff=false&gender=femenino&limit=100');
  if (!json) return [];

  return Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
    ? json.data.items
    : [];
}

export default async function JugadorasPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const players = await fetchInitialFemalePlayersForSeo();

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Jugadoras (Fútbol Femenino)', en: 'Women Players' }),
      href: localizePathname('/jugadoras', locale),
      absoluteUrl: buildLocalizedUrl('/jugadoras', locale, baseUrl),
    },
  ];

  return (
    <>
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <JugadoresClientView
        initialGender="femenino"
        initialPlayers={players.slice(0, 15) as any}
        initialTotal={players.length}
      />

      {players.length > 0 && (
        <nav aria-label="Índice de Fichas Técnicas de Futbolistas Femeninas" className="sr-only">
          <h2>Jugadoras de fútbol femenino disponibles para pruebas y clubes</h2>
          <ul>
            {players.map((p) => {
              const profileId = p.user_id || p.id;
              const fullName = `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Jugadora Libre';
              return (
                <li key={profileId}>
                  <Link href={localizePathname(`/perfil/${profileId}`, locale)}>
                    {fullName} — {p.primary_position || 'Futbolista'}
                    {p.current_city ? ` (${p.current_city})` : ''}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
