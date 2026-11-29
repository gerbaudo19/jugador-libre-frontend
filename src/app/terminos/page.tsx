import { Metadata } from 'next';
import React from 'react';
import { TerminosClientView } from './TerminosClientView';

export const metadata: Metadata = {
  title: 'Términos y Condiciones',
  description: 'Condiciones de uso y marco legal de la plataforma deportiva comunitaria Jugador Libre.',
  alternates: {
    canonical: 'https://jugadorlibre.com/terminos',
  },
  openGraph: {
    title: 'Términos y Condiciones | Jugador Libre',
    description: 'Condiciones de uso y marco legal de la plataforma deportiva comunitaria Jugador Libre.',
    url: 'https://jugadorlibre.com/terminos',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function TerminosPage() {
  return <TerminosClientView />;
}
