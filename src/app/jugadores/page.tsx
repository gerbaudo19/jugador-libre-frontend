import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { JugadoresClientView } from './JugadoresClientView';

export const metadata: Metadata = {
  title: 'Futbolistas Libres: Fichas Técnicas y Videos',
  description:
    'Directorio oficial de futbolistas libres con pase en su poder, videos de jugadas, posición, estatura y pierna hábil para scouting directo de clubes.',
  alternates: {
    canonical: 'https://jugadorlibre.com/jugadores',
    languages: {
      'es-AR': 'https://jugadorlibre.com/jugadores',
      es: 'https://jugadorlibre.com/jugadores',
      en: 'https://jugadorlibre.com/jugadores?lang=en',
      'x-default': 'https://jugadorlibre.com/jugadores',
    },
  },
  openGraph: {
    title: 'Futbolistas Libres: Fichas Técnicas y Videos | Jugador Libre',
    description:
      'Directorio oficial de futbolistas libres con pase en su poder, videos de jugadas, posición, estatura y pierna hábil para scouting directo de clubes.',
    url: 'https://jugadorlibre.com/jugadores',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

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
    `${API_BASE_URL}/players/directory?role=player&limit=100`,
    'http://127.0.0.1:4000/api/players/directory?role=player&limit=100',
    'https://api.jugadorlibre.com/api/players/directory?role=player&limit=100',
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
      <JugadoresClientView />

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
