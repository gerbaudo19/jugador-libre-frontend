import React from 'react';
import { Metadata } from 'next';
import { LoginClientView } from './LoginClientView';

export const metadata: Metadata = {
  title: 'Iniciar Sesión',
  description:
    'Ingresá a tu panel deportivo en Jugador Libre para gestionar convocatorias, fichas técnicas y postulaciones.',
  alternates: {
    canonical: 'https://jugadorlibre.com/login',
  },
  openGraph: {
    title: 'Iniciar Sesión | Jugador Libre',
    description:
      'Ingresá a tu panel deportivo en Jugador Libre para gestionar convocatorias, fichas técnicas y postulaciones.',
    url: 'https://jugadorlibre.com/login',
    siteName: 'Jugador Libre',
    locale: 'es_AR',
    type: 'website',
  },
};

export default function LoginPage() {
  return <LoginClientView />;
}
