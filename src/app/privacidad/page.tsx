import { Metadata } from 'next';
import React from 'react';
import { PrivacidadClientView } from './PrivacidadClientView';

// Política de Privacidad y Datos Deportivos — Jugador Libre
export const metadata: Metadata = {
  title: 'Política de Privacidad y Datos Deportivos',
  description: 'Protección de datos personales, imágenes y privacidad de los deportistas y usuarios en Jugador Libre.',
  alternates: {
    canonical: 'https://jugadorlibre.com/privacidad',
  },
  openGraph: {
    title: 'Política de Privacidad y Datos Deportivos | Jugador Libre',
    description: 'Protección de datos personales, imágenes y privacidad de los deportistas y usuarios en Jugador Libre.',
    url: 'https://jugadorlibre.com/privacidad',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function PrivacidadPage() {
  return <PrivacidadClientView />;
}
