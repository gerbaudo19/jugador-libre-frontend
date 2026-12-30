import type { Metadata } from 'next';
import { TransparenciaClientView } from './TransparenciaClientView';

export const metadata: Metadata = {
  title: 'Transparencia, Seguridad y Accesibilidad | Jugador Libre',
  description:
    'Verificación pública de seguridad en Jugador Libre: TrustedSite, SSL Labs, HSTS Preload, cabeceras CSP, Google Safe Browsing y accesibilidad WCAG 2.1.',
  alternates: {
    canonical: 'https://jugadorlibre.com/transparencia',
  },
  openGraph: {
    title: 'Transparencia, Seguridad y Accesibilidad | Jugador Libre',
    description:
      'Auditorías externas de seguridad (TrustedSite, SSL Labs, SecurityHeaders, Safe Browsing) y compromiso de accesibilidad en Jugador Libre.',
    url: 'https://jugadorlibre.com/transparencia',
  },
};

export default function TransparenciaPage() {
  return <TransparenciaClientView />;
}
