import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ScoutProfile } from '../../../types/scout';
import { safeJsonLd } from '../../../lib/json-ld';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../../i18n/seo';
import { fetchApiFromServer } from '../../../lib/server-fetch';
import { PublicClubShellClient } from './PublicClubShellClient';

async function fetchScoutProfile(id: string): Promise<ScoutProfile | null> {
  const json = await fetchApiFromServer<{ data?: ScoutProfile }>(`/scouts/profile/${id}`);
  return json?.data || null;
}

// CA 3.1.2: Metadatos Open Graph / Twitter Cards + Canonical propio sin duplicar marca
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const profile = await fetchScoutProfile(params.id);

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
  const profile = await fetchScoutProfile(params.id);
  if (!profile) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const clubUrl = `${baseUrl}/club/${params.id}`;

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

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Convocatorias',
        item: `${baseUrl}/empleos`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: profile.organizationName,
        item: clubUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <PublicClubShellClient profile={profile} />
    </>
  );
}
