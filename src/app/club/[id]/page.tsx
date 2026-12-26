import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ScoutProfile } from '../../../types/scout';
import { safeJsonLd } from '../../../lib/json-ld';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../../i18n/seo';
import { localizePathname } from '../../../i18n/types';
import { fetchApiFromServerDetailed } from '../../../lib/server-fetch';
import { BreadcrumbTrail } from '../../../components/seo/BreadcrumbTrail';
import { PublicClubShellClient } from './PublicClubShellClient';

async function fetchScoutProfileDetailed(id: string) {
  const res = await fetchApiFromServerDetailed<{ data?: ScoutProfile }>(`/scouts/profile/${id}`);
  return {
    profile: res.data?.data || null,
    status: res.status,
  };
}

// CA 3.1.2: Metadatos Open Graph / Twitter Cards + Canonical propio sin duplicar marca
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { profile, status } = await fetchScoutProfileDetailed(params.id);

  if (status === 'unavailable') {
    return {
      title: { absolute: 'Perfil Institucional en carga | Jugador Libre' },
      description: 'Conectando con el perfil institucional verificado en Jugador Libre.',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  if (!profile) {
    return {
      title: { absolute: 'Perfil Institucional no encontrado | Jugador Libre' },
      description: 'Plataforma de reclutamiento de fútbol y detección de talentos.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const suffix = ' | Jugador Libre';
  const maxBody = 60 - suffix.length;
  const rawBody = `${profile.organizationName} (${profile.competitionCategory || 'Club Oficial'})`;
  const cleanTitle = `${rawBody.length > maxBody ? rawBody.slice(0, maxBody).trim() : rawBody}${suffix}`;

  const description = `${profile.organizationName} — ${profile.city}, ${profile.country}. Perfil institucional, convocatorias y membrete oficial de captación en Jugador Libre.`;
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates(`/club/${params.id}`, locale, baseUrl);
  const url = alternates.canonical;

  return {
    title: { absolute: cleanTitle },
    description: description.slice(0, 158),
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title: cleanTitle,
      description: description.slice(0, 158),
      url,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'profile',
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: description.slice(0, 158),
      images: [`${baseUrl}/og-image.png`],
    },
  };
}

export default async function PublicClubPage({
  params,
}: {
  params: { id: string };
}) {
  const { profile, status } = await fetchScoutProfileDetailed(params.id);
  if (status === 'not_found') {
    notFound();
  }

  const locale = getServerLocale();

  if (!profile) {
    return (
      <main className="min-h-[60vh] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-6">
        <div className="max-w-md border border-white/[0.1] bg-[#121715] p-6 space-y-4 text-center">
          <h1 className="jl-display text-xl font-bold">
            {pickLocalized(locale, {
              es: 'Cargando perfil institucional',
              en: 'Loading club profile',
            })}
          </h1>
          <p className="text-xs text-[#A0A8A3] leading-relaxed">
            {pickLocalized(locale, {
              es: 'El servidor está despertando. Recargá en unos segundos o explorá las convocatorias activas.',
              en: 'The server is waking up. Refresh in a few seconds or browse active football trials.',
            })}
          </p>
          <Link
            href={localizePathname('/empleos', locale)}
            className="inline-block px-4 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
          >
            {pickLocalized(locale, { es: 'Ver Convocatorias', en: 'Browse Trials' })}
          </Link>
        </div>
      </main>
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const clubUrl = buildLocalizedUrl(`/club/${params.id}`, locale, baseUrl);

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: profile.organizationName,
    url: clubUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.city,
      addressCountry: profile.country || 'AR',
    },
  };

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Convocatorias', en: 'Trials & Jobs' }),
      href: localizePathname('/empleos', locale),
      absoluteUrl: buildLocalizedUrl('/empleos', locale, baseUrl),
    },
    {
      name: profile.organizationName,
      href: localizePathname(`/club/${params.id}`, locale),
      absoluteUrl: clubUrl,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>
      <PublicClubShellClient profile={profile} />
    </>
  );
}
