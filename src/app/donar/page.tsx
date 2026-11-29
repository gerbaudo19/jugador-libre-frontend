import React from 'react';
import type { Metadata } from 'next';
import { DonarClientView } from './DonarClientView';

export const metadata: Metadata = {
  title: {
    absolute: 'Apoyar el Proyecto | Jugador Libre',
  },
  description:
    'Colaborá con el mantenimiento de servidores y base de datos para que Jugador Libre siga siendo 100% gratuito para futbolistas y clubes de todo el país.',
  alternates: {
    canonical: 'https://jugadorlibre.com/donar',
    languages: {
      'es-AR': 'https://jugadorlibre.com/donar',
      es: 'https://jugadorlibre.com/donar',
      en: 'https://jugadorlibre.com/donar?lang=en',
      'x-default': 'https://jugadorlibre.com/donar',
    },
  },
  openGraph: {
    title: 'Apoyar a Jugador Libre | Scouting Gratuito',
    description:
      'Tu aporte permite mantener la plataforma 100% gratuita para miles de futbolistas libres, cuerpos técnicos y clubes.',
    url: 'https://jugadorlibre.com/donar',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function DonarPage() {
  return <DonarClientView />;
}
