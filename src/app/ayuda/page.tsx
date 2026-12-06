import React from 'react';
import { Metadata } from 'next';
import { AyudaClientView } from './AyudaClientView';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/ayuda', locale);
  const title = pickLocalized(locale, {
    es: 'Centro de Ayuda y Preguntas',
    en: 'Help Center & Platform Guides',
  });
  const description = pickLocalized(locale, {
    es: 'Respuestas sobre convocatorias oficiales, armado de ficha técnica con video, credencial QR y registro de clubes.',
    en: 'Guides on official football trials, building your digital player profile with video, QR credentials, and club registration.',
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

export default function AyudaPage() {
  return <AyudaClientView />;
}
