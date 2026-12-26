import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ProfesionalesClientView } from './ProfesionalesClientView';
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
  const alternates = buildLanguageAlternates('/profesionales', locale);
  const title = pickLocalized(locale, {
    es: 'Cuerpo Técnico, DT, PF, Nutricionistas y Utileros de Fútbol',
    en: 'Football Coaching, Medical, Nutrition & Kit Staff Directory',
  });
  const description = pickLocalized(locale, {
    es: 'Directorio de directores técnicos, preparadores físicos, nutricionistas deportivos, kinesiólogos, analistas de video y utileros disponibles para clubes.',
    en: 'Directory of head coaches, fitness trainers, sports nutritionists, physiotherapists, video analysts, and kit managers available for football clubs.',
  });

  return {
    title,
    description,
    keywords: [
      'cuerpo tecnico futbol',
      'directores tecnicos disponibles',
      'nutricionista deportivo trabajo',
      'preparador fisico futbol',
      'utilero de futbol empleo',
      'analista de video futbol',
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

interface DirectoryStaffSummary {
  id: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  primary_position?: string;
  current_city?: string;
}

async function fetchInitialStaffForSeo(): Promise<DirectoryStaffSummary[]> {
  const json = await fetchApiFromServer<{
    data?: DirectoryStaffSummary[] | { items?: DirectoryStaffSummary[] };
  }>('/players/directory?role=staff&limit=100');
  if (!json) return [];

  return Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
    ? json.data.items
    : [];
}

export default async function ProfesionalesPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const staffList = await fetchInitialStaffForSeo();

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Cuerpo Técnico y Staff', en: 'Coaching & Medical Staff' }),
      href: localizePathname('/profesionales', locale),
      absoluteUrl: buildLocalizedUrl('/profesionales', locale, baseUrl),
    },
  ];

  return (
    <>
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <Suspense fallback={null}>
        <ProfesionalesClientView
          initialStaff={staffList.slice(0, 15) as any}
          initialTotal={staffList.length}
        />
      </Suspense>

      {staffList.length > 0 && (
        <nav aria-label="Índice de Profesionales y Cuerpo Técnico" className="sr-only">
          <h2>Profesionales de cuerpo técnico, medicina deportiva y utilería disponibles</h2>
          <ul>
            {staffList.map((s) => {
              const profileId = s.user_id || s.id;
              const fullName = `${s.first_name || ''} ${s.last_name || ''}`.trim() || 'Profesional Staff';
              return (
                <li key={profileId}>
                  <Link href={localizePathname(`/perfil/${profileId}`, locale)}>
                    {fullName} — {s.primary_position || 'Staff Técnico'}
                    {s.current_city ? ` (${s.current_city})` : ''}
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
