import React from 'react';
import type { Metadata } from 'next';
import { buildLanguageAlternates, getOgLocale, getServerLocale } from '../../i18n/seo';
import { ContactoClientView } from './ContactoClientView';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/contacto', locale);

  return {
    title: {
      absolute:
        locale === 'en'
          ? 'Contact Us | Jugador Libre'
          : 'Contacto | Jugador Libre',
    },
    description:
      locale === 'en'
        ? 'Contact the Jugador Libre team directly for technical support, account or profile help, club verification, commercial proposals, or suggestions.'
        : 'Escribile directo al equipo de Jugador Libre por problemas técnicos, ayuda con tu cuenta o ficha, verificación de clubes, propuestas comerciales o sugerencias.',
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title:
        locale === 'en'
          ? 'Contact Jugador Libre'
          : 'Contacto Directo | Jugador Libre',
      description:
        locale === 'en'
          ? 'Send a direct message without registering: technical issues, club verification, proposals, or feedback.'
          : 'Envianos un mensaje directo sin registrarte: problemas técnicos, consultas de cuenta, verificación de clubes, propuestas o sugerencias.',
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

export default function ContactoPage() {
  return <ContactoClientView />;
}
