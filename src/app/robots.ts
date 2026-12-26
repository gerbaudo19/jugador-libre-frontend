import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';

  const commonAllow = [
    '/',
    '/empleos',
    '/jugadores',
    '/jugadoras',
    '/profesionales',
    '/pruebas',
    '/pruebas/',
    '/articulos',
    '/articulos/',
    '/nosotros',
    '/ayuda',
    '/contacto',
    '/donar',
    '/terminos',
    '/privacidad',
    '/perfil/',
    '/club/',
    '/llms.txt',
    '/llms-full.txt',
    '/ai.json',
    '/ads.txt',
  ];

  const commonDisallow = [
    '/wizard/',
    '/admin/',
    '/club/mis-busquedas',
    '/club/candidatos/',
    '/api/',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: commonAllow,
        disallow: commonDisallow,
      },
      {
        userAgent: ['Mediapartners-Google', 'AdsBot-Google'],
        allow: commonAllow,
        disallow: commonDisallow,
      },
      {
        userAgent: [
          'GPTBot',
          'ClaudeBot',
          'PerplexityBot',
          'Google-Extended',
          'Bingbot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'Claude-SearchBot',
          'Perplexity-User',
          'Applebot',
          'Applebot-Extended',
          'Meta-ExternalAgent',
        ],
        allow: commonAllow,
        disallow: commonDisallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
