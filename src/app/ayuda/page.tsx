import React from 'react';
import { Metadata } from 'next';
import { AyudaClientView } from './AyudaClientView';

export const metadata: Metadata = {
  title: 'Centro de Ayuda y Preguntas',
  description:
    'Respuestas sobre convocatorias oficiales, armado de ficha técnica con video, credencial QR y registro de clubes.',
  alternates: {
    canonical: 'https://jugadorlibre.com/ayuda',
  },
  openGraph: {
    title: 'Centro de Ayuda y Preguntas | Jugador Libre',
    description:
      'Respuestas sobre convocatorias oficiales, armado de ficha técnica con video, credencial QR y registro de clubes.',
    url: 'https://jugadorlibre.com/ayuda',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function AyudaPage() {
  return <AyudaClientView />;
}
