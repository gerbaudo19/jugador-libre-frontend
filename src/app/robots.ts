import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';

  const commonAllow = [
    '/',
    '/empleos',
    '/jugadores',
    '/profesionales',
    '/articulos',
    '/articulos/',
    '/ayuda',
    '/donar',
    '/terminos',
    '/privacidad',
    '/perfil/',
    '/club/',
    '/llms.txt',
    '/llms-full.txt',
    '/ai.json',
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
