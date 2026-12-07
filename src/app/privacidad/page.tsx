import { Metadata } from 'next';
import React from 'react';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../i18n/seo';
import { PrivacidadClientView } from './PrivacidadClientView';

// Política de Privacidad y Datos Deportivos — Jugador Libre
export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/privacidad', locale);

  return {
    title:
      locale === 'en'
        ? 'Privacy Policy & Sports Data'
        : 'Política de Privacidad y Datos Deportivos',
    description:
      locale === 'en'
        ? 'Protection of personal data, images, and privacy for athletes and users on Jugador Libre.'
        : 'Protección de datos personales, imágenes y privacidad de los deportistas y usuarios en Jugador Libre.',
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title:
        locale === 'en'
          ? 'Privacy Policy & Sports Data | Jugador Libre'
          : 'Política de Privacidad y Datos Deportivos | Jugador Libre',
      description:
        locale === 'en'
          ? 'Protection of personal data, images, and privacy for athletes and users on Jugador Libre.'
          : 'Protección de datos personales, imágenes y privacidad de los deportistas y usuarios en Jugador Libre.',
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

export default function PrivacidadPage() {
  return <PrivacidadClientView />;
}
