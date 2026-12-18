import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { JugadoresClientView } from './JugadoresClientView';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/jugadores', locale);
  const title = pickLocalized(locale, {
    es: 'Futbolistas Libres: Fichas Técnicas y Videos',
    en: 'Free Agent Footballers: Profiles & Highlight Videos',
  });
  const description = pickLocalized(locale, {
    es: 'Directorio oficial de futbolistas libres con pase en su poder, videos de jugadas, posición, estatura y pierna hábil para scouting directo de clubes.',
    en: 'Official directory of free-agent football players with highlight videos, position, height, preferred foot, and direct club scouting access.',
  });

  return {
    title,
    description,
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

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface DirectoryPlayerSummary {
  id: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  primary_position?: string;
  current_city?: string;
}

async function fetchInitialPlayersForSeo(): Promise<DirectoryPlayerSummary[]> {
  const candidateUrls = [
    `${API_BASE_URL}/players/directory?isStaff=false&gender=masculino&limit=100`,
    'http://127.0.0.1:4000/api/players/directory?isStaff=false&gender=masculino&limit=100',
    'https://api.jugadorlibre.com/api/players/directory?isStaff=false&gender=masculino&limit=100',
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const items = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
          ? json.data.items
          : [];
        if (items.length > 0) return items;
      }
    } catch {
      // Fallback silencioso si la API no responde en build
    }
  }

  return [];
}

export default async function JugadoresPage() {
  const players = await fetchInitialPlayersForSeo();

  return (
    <>
      <JugadoresClientView
        initialGender="masculino"
        initialPlayers={players.slice(0, 15) as any}
        initialTotal={players.length}
      />

      {players.length > 0 && (
        <nav aria-label="Índice de Fichas Técnicas de Futbolistas Libres" className="sr-only">
          <h2>Futbolistas libres disponibles para pruebas y clubes</h2>
          <ul>
            {players.map((p) => {
              const profileId = p.user_id || p.id;
              const fullName = `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Futbolista Libre';
              return (
                <li key={profileId}>
                  <Link href={`/perfil/${profileId}`}>
                    {fullName} — {p.primary_position || 'Jugador'}{p.current_city ? ` (${p.current_city})` : ''}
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
