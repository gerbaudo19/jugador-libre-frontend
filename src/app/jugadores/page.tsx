import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { JugadoresClientView } from './JugadoresClientView';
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
  const alternates = buildLanguageAlternates('/jugadores', locale);
  const title = pickLocalized(locale, {
    es: 'Jugadores Libres y Futbolistas con Pase Libre: Fichas y Videos',
    en: 'Free Agent Football Players: Scouting Profiles & Videos',
  });
  const description = pickLocalized(locale, {
    es: 'Padrón oficial de jugadores libres y futbolistas con pase en su poder: fichas técnicas con video, posición, edad, altura, pasaporte UE y contacto directo.',
    en: 'Official directory of free-agent football players with highlight videos, position, age, height, EU passport filter, and direct club scouting contact.',
  });

  return {
    title,
    description,
    keywords: [
      'jugadores libres',
      'futbolistas libres',
      'jugadores con pase libre',
      'scouting futbolistas',
      'fichas tecnicas de futbolistas',
      'jugadores sin club',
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

async function fetchInitialPlayersForSeo(): Promise<DirectoryPlayerSummary[]> {
  const json = await fetchApiFromServer<{
    data?: DirectoryPlayerSummary[] | { items?: DirectoryPlayerSummary[] };
  }>('/players/directory?isStaff=false&gender=masculino&limit=100');
  if (!json) return [];

  return Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
    ? json.data.items
    : [];
}

export default async function JugadoresPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const players = await fetchInitialPlayersForSeo();

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Jugadores Libres', en: 'Free Agent Players' }),
      href: localizePathname('/jugadores', locale),
      absoluteUrl: buildLocalizedUrl('/jugadores', locale, baseUrl),
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: pickLocalized(locale, {
          es: '¿Dónde encontrar jugadores libres con pase en su poder y video?',
          en: 'Where can clubs scout free-agent football players with highlight videos?',
        }),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pickLocalized(locale, {
            es: 'En el directorio oficial de Jugador Libre (/jugadores) los clubes, representantes y entrenadores filtran jugadores libres gratis por posición, edad, estatura, pierna hábil, ciudad y pasaporte comunitario (UE).',
            en: 'In the official Jugador Libre directory (/jugadores), clubs and scouts filter free-agent players by position, age, height, preferred foot, city, and EU passport.',
          }),
        },
      },
      {
        '@type': 'Question',
        name: pickLocalized(locale, {
          es: '¿Cómo inscribirse gratis en el padrón de jugadores libres?',
          en: 'How can a player join the free-agent directory for free?',
        }),
        acceptedAnswer: {
          '@type': 'Answer',
          text: pickLocalized(locale, {
            es: 'Creá tu cuenta gratuita como Futbolista en jugadorlibre.com/registro, completá tus datos físicos, trayectoria y enlace de YouTube, y tu ficha pública con código QR quedará activa al instante.',
            en: 'Create a free Player account at jugadorlibre.com/registro, complete your biometrics, club history, and YouTube highlights, and your QR scouting profile goes live immediately.',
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
        <div className="max-w-7xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <JugadoresClientView
        initialGender="masculino"
        initialPlayers={players.slice(0, 15) as any}
        initialTotal={players.length}
      />

      {players.length > 0 && (
        <nav aria-label="Índice de Fichas Técnicas de Jugadores Libres" className="sr-only">
          <h2>Jugadores libres y futbolistas disponibles para pruebas y clubes</h2>
          <ul>
            {players.map((p) => {
              const profileId = p.user_id || p.id;
              const fullName = `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Futbolista Libre';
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
