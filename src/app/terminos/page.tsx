import { Metadata } from 'next';
import React from 'react';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../i18n/seo';
import { TerminosClientView } from './TerminosClientView';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/terminos', locale);

  return {
    title: locale === 'en' ? 'Terms & Conditions' : 'Términos y Condiciones',
    description:
      locale === 'en'
        ? 'Terms of use and legal framework of the Jugador Libre community football platform.'
        : 'Condiciones de uso y marco legal de la plataforma deportiva comunitaria Jugador Libre.',
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title:
        locale === 'en'
          ? 'Terms & Conditions | Jugador Libre'
          : 'Términos y Condiciones | Jugador Libre',
      description:
        locale === 'en'
          ? 'Terms of use and legal framework of the Jugador Libre community football platform.'
          : 'Condiciones de uso y marco legal de la plataforma deportiva comunitaria Jugador Libre.',
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

export default function TerminosPage() {
  return <TerminosClientView />;
}
