import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_STAFF_ROLES } from '../../../constants/staff-departments';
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
import { PublicProfileShellClient } from './PublicProfileShellClient';

async function fetchPlayerProfileDetailed(id: string) {
  const res = await fetchApiFromServerDetailed<{ data?: any }>(`/players/profile/${id}`);
  return {
    profile: res.data?.data || null,
    status: res.status,
  };
}

function buildShortProfileTitle(rawBody: string): string {
  const suffix = ' | Jugador Libre';
  const maxBody = 60 - suffix.length;
  let body = rawBody.trim();
  if (body.length > maxBody) {
    body = body.slice(0, maxBody).trim();
  }
  return `${body}${suffix}`;
}

// CA 2.5.3: Metadatos Open Graph / Twitter Cards + Canonical propio sin duplicar marca
export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { profile, status } = await fetchPlayerProfileDetailed(params.id);

  if (status === 'unavailable') {
    return {
      title: { absolute: 'Ficha deportiva en carga | Jugador Libre' },
      description: 'Conectando con el expediente deportivo oficial en Jugador Libre.',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  if (!profile) {
    return {
      title: { absolute: 'Ficha no encontrada | Jugador Libre' },
      description: 'Plataforma de reclutamiento deportivo para futbolistas y profesionales del fútbol.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const isStaff =
    Boolean(profile.staff_department) || ALL_STAFF_ROLES.includes(profile.primary_position);
  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();

  const cleanTitle = buildShortProfileTitle(
    isStaff
      ? `${fullName} – ${profile.primary_position}`
      : `${fullName} – ${profile.primary_position}${profile.age ? ` (${profile.age})` : ''}`
  );

  const description = isStaff
    ? `Ficha profesional de ${fullName} (${profile.primary_position}). Licencias, trayectoria en clubes y contacto directo en Jugador Libre.`
    : `Ficha técnica de ${fullName}: ${profile.primary_position}, altura ${profile.height_cm || '---'} cm, pie ${profile.preferred_foot || 'hábil'}. Trayectoria y videos en Jugador Libre.`;

  const locale = getServerLocale();
  const alternates = buildLanguageAlternates(`/perfil/${params.id}`, locale, baseUrl);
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

export default async function PublicProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const { profile, status } = await fetchPlayerProfileDetailed(params.id);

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
              es: 'Sincronizando expediente deportivo',
              en: 'Syncing athletic profile',
            })}
          </h1>
          <p className="text-xs text-[#A0A8A3] leading-relaxed">
            {pickLocalized(locale, {
              es: 'El servidor está despertando. Recargá la página en unos segundos o explorá el directorio activo.',
              en: 'The server is waking up. Refresh in a few seconds or browse the active directory.',
            })}
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href={localizePathname('/jugadores', locale)}
              className="px-4 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
            >
              {pickLocalized(locale, { es: 'Ver Jugadores', en: 'Browse Players' })}
            </Link>
            <Link
              href={localizePathname('/empleos', locale)}
              className="px-4 py-2 border border-white/[0.14] text-[#ECEAE4] text-xs font-semibold"
            >
              {pickLocalized(locale, { es: 'Convocatorias', en: 'Trials' })}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const profileUrl = buildLocalizedUrl(`/perfil/${params.id}`, locale, baseUrl);
  const isStaff =
    Boolean(profile.staff_department) || ALL_STAFF_ROLES.includes(profile.primary_position);
  const isFemale = !isStaff && String(profile.gender || '').toLowerCase() === 'femenino';
  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();

  // NOTA SEO/GSC: No se emite VideoObject en fichas de perfil porque no son "watch pages" dedicadas
  // (evita los errores "El vídeo no está en una página de visualización" en Google Search Console).
  const personJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: fullName,
    jobTitle: profile.primary_position,
    nationality: profile.nationality || 'Argentina',
    url: profileUrl,
    description:
      profile.bio_summary ||
      `${fullName} — ${profile.primary_position} registrado en Jugador Libre.`,
    ...(profile.current_city || profile.current_country
      ? {
          homeLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: profile.current_city || undefined,
              addressCountry: profile.current_country || profile.nationality || undefined,
            },
          },
        }
      : {}),
  };

  const sectionPath = isStaff ? '/profesionales' : isFemale ? '/jugadoras' : '/jugadores';
  const sectionName = pickLocalized(locale, {
    es: isStaff ? 'Cuerpo Técnico' : isFemale ? 'Jugadoras' : 'Jugadores',
    en: isStaff ? 'Coaching Staff' : isFemale ? 'Women Players' : 'Players',
  });

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: sectionName,
      href: localizePathname(sectionPath, locale),
      absoluteUrl: buildLocalizedUrl(sectionPath, locale, baseUrl),
    },
    {
      name: fullName,
      href: localizePathname(`/perfil/${params.id}`, locale),
      absoluteUrl: profileUrl,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }}
      />
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>
      <PublicProfileShellClient profile={profile} isStaff={isStaff} />
    </>
  );
}
