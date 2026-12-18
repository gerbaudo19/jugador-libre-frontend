import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { JugadoresClientView } from '../jugadores/JugadoresClientView';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/jugadoras', locale);
  const title = pickLocalized(locale, {
    es: 'Futbolistas Femeninas Libres: Jugadoras, Fichas y Videos',
    en: 'Free Agent Women Footballers: Profiles & Highlight Videos',
  });
  const description = pickLocalized(locale, {
    es: 'Directorio oficial de jugadoras de fútbol femenino libres con fichas técnicas, videos de jugadas, posición, estatura y pierna hábil para scouting directo de clubes.',
    en: 'Official directory of free-agent women’s football players with highlight videos, position, height, preferred foot, and direct club scouting access.',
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

async function fetchInitialFemalePlayersForSeo(): Promise<DirectoryPlayerSummary[]> {
  const candidateUrls = [
    `${API_BASE_URL}/players/directory?isStaff=false&gender=femenino&limit=100`,
    'http://127.0.0.1:4000/api/players/directory?isStaff=false&gender=femenino&limit=100',
    'https://api.jugadorlibre.com/api/players/directory?isStaff=false&gender=femenino&limit=100',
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

export default async function JugadorasPage() {
  const players = await fetchInitialFemalePlayersForSeo();

  return (
    <>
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
                  <Link href={`/perfil/${profileId}`}>
                    {fullName} — {p.primary_position || 'Jugadora'}{p.current_city ? ` (${p.current_city})` : ''}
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
