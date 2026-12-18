import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ProfesionalesClientView } from './ProfesionalesClientView';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/profesionales', locale);
  const title = pickLocalized(locale, {
    es: 'Cuerpo Técnico y Profesionales del Fútbol',
    en: 'Football Coaching & Technical Staff Directory',
  });
  const description = pickLocalized(locale, {
    es: 'Padrón de directores técnicos, preparadores físicos, entrenadores de arqueros, analistas de video, médicos y utileros disponibles para clubes.',
    en: 'Directory of head coaches, fitness coaches, goalkeeping coaches, video analysts, sports physicians, and kit managers available for clubs.',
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

interface DirectoryStaffSummary {
  id: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  primary_position?: string;
  current_city?: string;
}

async function fetchInitialStaffForSeo(): Promise<DirectoryStaffSummary[]> {
  const candidateUrls = [
    `${API_BASE_URL}/players/directory?role=staff&limit=100`,
    'http://127.0.0.1:4000/api/players/directory?role=staff&limit=100',
    'https://api.jugadorlibre.com/api/players/directory?role=staff&limit=100',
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
      // Fallback silencioso
    }
  }

  return [];
}

export default async function ProfesionalesPage() {
  const staffList = await fetchInitialStaffForSeo();

  return (
    <>
      <Suspense fallback={null}>
        <ProfesionalesClientView
          initialStaff={staffList.slice(0, 15) as any}
          initialTotal={staffList.length}
        />
      </Suspense>

      {staffList.length > 0 && (
        <nav aria-label="Índice de Profesionales y Cuerpo Técnico" className="sr-only">
          <h2>Integrantes de cuerpo técnico, salud deportiva y scouting registrados</h2>
          <ul>
            {staffList.map((s) => {
              const profileId = s.user_id || s.id;
              const fullName = `${s.first_name || ''} ${s.last_name || ''}`.trim() || 'Profesional Deportivo';
              return (
                <li key={profileId}>
                  <Link href={`/perfil/${profileId}`}>
                    {fullName} — {s.primary_position || 'Staff Técnico'}{s.current_city ? ` (${s.current_city})` : ''}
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
