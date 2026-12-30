import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { NavigationBar } from '../components/layout/NavigationBar';
import { FooterSection } from '../components/layout/FooterSection';
import { normalizeAdsenseClientId } from '../lib/adsense';
import { getServerLocale } from '../i18n/seo';

const inter = Inter({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-inter',
});

const outfit = Outfit({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-outfit',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#059669',
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com'),
  title: {
    default: 'Jugador Libre | Futbolistas Libres, Pase Libre y Pruebas',
    template: '%s | Jugador Libre',
  },
  description:
    'Fichas técnicas digitales con video para futbolistas libres y staff. Postulate gratis a pruebas oficiales y convocatorias de clubes de fútbol verificados.',
  keywords: [
    'fútbol',
    'futbolistas libres',
    'pruebas de fútbol',
    'convocatorias de fútbol',
    'scouting deportivo',
    'fuerzas básicas',
    'fútbol formativo',
    'visorías de fútbol',
    'ficha técnica de fútbol',
    'clubes de fútbol',
    'representantes de jugadores',
    'argentina',
    'españa',
    'uruguay',
    'méxico',
  ],
  authors: [{ name: 'Jugador Libre', url: 'https://jugadorlibre.com' }],
  creator: 'Jugador Libre',
  publisher: 'Jugador Libre',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: 'https://jugadorlibre.com',
    siteName: 'Jugador Libre',
    title: 'Jugador Libre — Convocatorias y Scouting Oficial de Fútbol',
    description:
      'Conectamos a futbolistas libres con clubes oficiales. Ficha técnica digital con videos de jugadas y pruebas de captación.',
    images: [
      {
        url: 'https://jugadorlibre.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Jugador Libre — Convocatorias y Scouting Oficial de Fútbol',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jugador Libre — Scouting y Convocatorias de Fútbol',
    description:
      'Descubre convocatorias oficiales de clubes o crea tu ficha técnica con videos de jugadas.',
    images: ['https://jugadorlibre.com/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const serverLocale = getServerLocale();
  const adsenseClientId = normalizeAdsenseClientId(
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
  );

  return (
    <html lang={serverLocale} className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{var m=document.cookie.match(/(?:^|;\\s*)jl_locale=(es|en)(?:;|$)/);var s=localStorage.getItem('jl_locale');var q=new URLSearchParams(location.search).get('lang');var l=(q==='en'||q==='es')?q:(s==='en'||s==='es')?s:(m?m[1]:'es');document.documentElement.lang=l;}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#059669" />
        <link rel="dns-prefetch" href="https://api.jugadorlibre.com" />
        <link rel="preconnect" href="https://api.jugadorlibre.com" crossOrigin="anonymous" />
        {adsenseClientId && (
          <>
            <meta name="google-adsense-account" content={adsenseClientId} />
            <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
            <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
          </>
        )}
        {/* Google Analytics GA4 + Google Consent Mode v2 (RGPD/EEE + Global) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-5L4V4KGM82" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'analytics_storage': 'granted',
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'region': ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'],
                'wait_for_update': 500
              });
              gtag('consent', 'default', {
                'analytics_storage': 'granted',
                'ad_storage': '${adsenseClientId ? 'granted' : 'denied'}',
                'ad_user_data': '${adsenseClientId ? 'granted' : 'denied'}',
                'ad_personalization': '${adsenseClientId ? 'granted' : 'denied'}'
              });
              gtag('js', new Date());
              gtag('config', 'G-5L4V4KGM82');
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C] bg-[#0A0D0C]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#22C55E] focus:text-[#0A0D0C] focus:font-bold focus:outline-none"
        >
          Saltar al contenido principal
        </a>

        <LanguageProvider initialLocale={serverLocale}>
          <AuthProvider>
            {/* Schema.org Datos Estructurados JSON-LD (Organization + WebSite con ImageObject Logo para Google Search) */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@graph': [
                    {
                      '@type': ['Organization', 'SportsOrganization'],
                      '@id': 'https://jugadorlibre.com/#organization',
                      name: 'Jugador Libre',
                      alternateName: 'JugadorLibre.com',
                      url: 'https://jugadorlibre.com',
                      logo: {
                        '@type': 'ImageObject',
                        '@id': 'https://jugadorlibre.com/#logo',
                        url: 'https://jugadorlibre.com/icon-512.png',
                        contentUrl: 'https://jugadorlibre.com/icon-512.png',
                        width: 512,
                        height: 512,
                        caption: 'Jugador Libre',
                      },
                      image: 'https://jugadorlibre.com/og-image.png',
                      description:
                        'Plataforma de reclutamiento y convocatorias deportivas para futbolistas y clubes.',
                      areaServed: [
                        { '@type': 'Country', name: 'Argentina' },
                        { '@type': 'Country', name: 'España' },
                        { '@type': 'Country', name: 'Uruguay' },
                        { '@type': 'Country', name: 'México' },
                      ],
                      sameAs: [
                        'https://www.instagram.com/jugadorlibre.arg/',
                        'https://www.linkedin.com/company/145352148',
                      ],
                    },
                    {
                      '@type': 'WebSite',
                      '@id': 'https://jugadorlibre.com/#website',
                      url: 'https://jugadorlibre.com',
                      name: 'Jugador Libre',
                      alternateName: ['JugadorLibre', 'Jugador Libre Fútbol'],
                      publisher: {
                        '@id': 'https://jugadorlibre.com/#organization',
                      },
                      inLanguage: ['es-AR', 'en'],
                    },
                  ],
                }),
              }}
            />

            <NavigationBar />

            <main id="main-content" className="flex-1 flex flex-col focus:outline-none" tabIndex={-1}>
              {children}
            </main>

            <FooterSection />
          </AuthProvider>
        </LanguageProvider>

        {adsenseClientId && (
          <Script
            id="google-adsense-sdk"
            async
            strategy="lazyOnload"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
          />
        )}
        <Script
          id="trustedsite-certification"
          async
          strategy="lazyOnload"
          src="https://cdn.ywxi.net/js/1.js"
        />
      </body>
    </html>
  );
}
