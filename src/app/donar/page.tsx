import React from 'react';
import type { Metadata } from 'next';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../i18n/seo';
import { DonarClientView } from './DonarClientView';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/donar', locale);

  return {
    title: {
      absolute:
        locale === 'en'
          ? 'Support the Project | Jugador Libre'
          : 'Apoyar el Proyecto | Jugador Libre',
    },
    description:
      locale === 'en'
        ? 'Support servers and database maintenance so Jugador Libre remains 100% free for footballers and clubs worldwide.'
        : 'Colaborá con el mantenimiento de servidores y base de datos para que Jugador Libre siga siendo 100% gratuito para futbolistas y clubes de todo el país.',
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title:
        locale === 'en'
          ? 'Support Jugador Libre | Free Football Scouting'
          : 'Apoyar a Jugador Libre | Scouting Gratuito',
      description:
        locale === 'en'
          ? 'Your contribution helps keep the platform 100% free for thousands of free-agent footballers, coaching staff, and clubs.'
          : 'Tu aporte permite mantener la plataforma 100% gratuita para miles de futbolistas libres, cuerpos técnicos y clubes.',
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

export default function DonarPage() {
  return <DonarClientView />;
}
