import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_STAFF_ROLES } from '../../../constants/staff-departments';
import { safeJsonLd } from '../../../lib/json-ld';
import { parseVideoUrl } from '../../../lib/videoParser';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../../i18n/seo';
import { PublicProfileShellClient } from './PublicProfileShellClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchPlayerProfile(id: string) {
  const candidateUrls = [
    `${API_BASE_URL}/players/profile/${id}`,
    `http://127.0.0.1:4000/api/players/profile/${id}`,
    `https://api.jugadorlibre.com/api/players/profile/${id}`,
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data) return json.data;
      }
    } catch {
      // Intentar siguiente endpoint
    }
  }

  return null;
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
  const profile = await fetchPlayerProfile(params.id);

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
  const isStaff = Boolean(profile.staff_department) || ALL_STAFF_ROLES.includes(profile.primary_position);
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
  const profile = await fetchPlayerProfile(params.id);
  if (!profile) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const profileUrl = `${baseUrl}/perfil/${params.id}`;
  const isStaff =
    Boolean(profile.staff_department) || ALL_STAFF_ROLES.includes(profile.primary_position);
  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();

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
  };

  // VideoObject estructurado cuando el perfil cuenta con video destacado para sanear Video Indexing en GSC
  const rawVideos = Array.isArray(profile.videos) ? profile.videos : [];
  const featuredVideo =
    rawVideos.find((v: any) => v?.is_featured || v?.isFeatured) || rawVideos[0] || null;
  const rawVideoUrl: string | undefined = featuredVideo?.video_url || featuredVideo?.videoUrl;
  const parsedVideo = rawVideoUrl ? parseVideoUrl(rawVideoUrl) : null;

  const videoJsonLd =
    parsedVideo && parsedVideo.embedUrl
      ? {
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: featuredVideo?.title || `Jugadas destacadas de ${fullName} (${profile.primary_position})`,
          description: `Compilado deportivo y jugadas de ${fullName} (${profile.primary_position}) en Jugador Libre.`,
          thumbnailUrl:
            parsedVideo.provider === 'youtube' && parsedVideo.videoId
              ? [`https://i.ytimg.com/vi/${parsedVideo.videoId}/hqdefault.jpg`]
              : [`${baseUrl}/og-image.png`],
          uploadDate:
            featuredVideo?.created_at ||
            profile.updated_at ||
            profile.created_at ||
            new Date().toISOString(),
          embedUrl: parsedVideo.embedUrl,
          contentUrl: parsedVideo.cleanUrl || rawVideoUrl,
        }
      : null;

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
        name: isStaff ? 'Cuerpo Técnico' : 'Jugadores',
        item: `${baseUrl}/${isStaff ? 'profesionales' : 'jugadores'}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: fullName,
        item: profileUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(videoJsonLd) }}
        />
      )}
      <PublicProfileShellClient profile={profile} isStaff={isStaff} />
    </>
  );
}
