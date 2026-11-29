import React from 'react';
import { Metadata } from 'next';
import { RegistroClientView } from './RegistroClientView';

export const metadata: Metadata = {
  title: 'Crear Cuenta Gratuita',
  description:
    'Registrate gratis como futbolista, integrante de cuerpo técnico o reclutador de club en Jugador Libre.',
  alternates: {
    canonical: 'https://jugadorlibre.com/registro',
  },
  openGraph: {
    title: 'Crear Cuenta Gratuita | Jugador Libre',
    description:
      'Registrate gratis como futbolista, integrante de cuerpo técnico o reclutador de club en Jugador Libre.',
    url: 'https://jugadorlibre.com/registro',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function RegisterPage() {
  return <RegistroClientView />;
}
