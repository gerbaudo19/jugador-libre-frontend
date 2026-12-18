import React from 'react';
import { Metadata } from 'next';
import { NosotrosClientView } from './NosotrosClientView';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/nosotros', locale);
  const title = pickLocalized(locale, {
    es: 'Sobre Nosotros: Misión, Verificación y Equipo Editorial',
    en: 'About Us: Mission, Club Verification & Editorial Standards',
  });
  const description = pickLocalized(locale, {
    es: 'Conocé cómo funciona Jugador Libre, nuestra misión gratuita para futbolistas y entrenadores, y cómo verificamos manualmente clubes y convocatorias.',
    en: 'Learn how Jugador Libre works, our free mission for footballers and coaches, and how we manually verify clubs and open trials.',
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

export default function NosotrosPage() {
  return <NosotrosClientView />;
}
