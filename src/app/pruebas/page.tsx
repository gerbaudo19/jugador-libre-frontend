import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { GEO_COUNTRIES } from '../../data/geo-countries';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import { safeJsonLd } from '../../lib/json-ld';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';
import { localizePathname } from '../../i18n/types';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const alternates = buildLanguageAlternates('/pruebas', locale, baseUrl);

  const title = pickLocalized(locale, {
    es: 'Pruebas y Visorías de Fútbol por País (2027) | Jugador Libre',
    en: 'Football Trials & Scouting Hubs by Country (2027) | Jugador Libre',
  });
  const description = pickLocalized(locale, {
    es: 'Directorio geográfico de pruebas de fútbol, visorías, veedurías y vacantes de cuerpo técnico en Argentina, México, España, Chile, Perú, Colombia y Uruguay.',
    en: 'Country-by-country football trials, youth academy scouting, women’s divisions, and coaching vacancies across Argentina, Mexico, Spain, Chile, Peru, Colombia, and Uruguay.',
  });

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/og-image.png`],
    },
  };
}

export default function PruebasGeoIndexPage() {
  const locale = getServerLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Pruebas por País', en: 'Trials by Country' }),
      href: localizePathname('/pruebas', locale),
      absoluteUrl: buildLocalizedUrl('/pruebas', locale, baseUrl),
    },
  ];

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pickLocalized(locale, {
      es: 'Pruebas y Convocatorias de Fútbol por País 2027',
      en: '2027 Football Trials & Scouting Hubs by Country',
    }),
    itemListElement: GEO_COUNTRIES.map((country, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: pickLocalized(locale, country.h1),
      url: buildLocalizedUrl(`/pruebas/${country.slug}`, locale, baseUrl),
    })),
  };

  return (
    <main className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }}
      />

      <div className="border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-6xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <header className="space-y-4 max-w-3xl">
          <span className="inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-[#22C55E]">
            {pickLocalized(locale, {
              es: 'Cobertura Internacional · Temporada 2027',
              en: 'International Scouting Coverage · 2027 Season',
            })}
          </span>
          <h1 className="jl-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.02em]">
            {pickLocalized(locale, {
              es: 'Pruebas, Visorías y Captación de Fútbol por País',
              en: 'Football Trials, Academy Visorías & Club Openings by Country',
            })}
          </h1>
          <p className="text-sm sm:text-base text-[#A0A8A3] leading-relaxed">
            {pickLocalized(locale, {
              es: 'Seleccioná tu país para consultar las ventanas de pruebas abiertas, categorías formativas y profesionales, documentación obligatoria (apto médico, pasaporte UE, libertad de acción) y convocatorias activas verificadas en Jugador Libre.',
              en: 'Select your country to inspect open trial windows, youth and senior divisions, required federation clearance documents, and verified active club openings on Jugador Libre.',
            })}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GEO_COUNTRIES.map((c) => (
            <article
              key={c.slug}
              className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E] transition-colors p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.12] text-[#22C55E] font-bold">
                    {c.isoRegion}
                  </span>
                  <span className="text-[#6D7671]">{c.cities.slice(0, 2).join(' · ')}</span>
                </div>
                <h2 className="jl-display text-xl font-bold text-[#ECEAE4]">
                  <Link
                    href={localizePathname(`/pruebas/${c.slug}`, locale)}
                    className="hover:text-[#22C55E] transition-colors"
                  >
                    {pickLocalized(locale, c.countryName)}
                  </Link>
                </h2>
                <p className="text-xs text-[#A0A8A3] leading-relaxed">
                  {pickLocalized(locale, c.description)}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c.cities.slice(0, 4).map((city) => (
                    <span
                      key={city}
                      className="px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.06] text-[10px] font-mono text-[#8A948E]"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                href={localizePathname(`/pruebas/${c.slug}`, locale)}
                className="inline-flex items-center justify-between pt-4 border-t border-white/[0.08] text-xs font-bold text-[#22C55E] hover:text-[#ECEAE4]"
              >
                <span>
                  {pickLocalized(locale, {
                    es: `Ver guía y pruebas en ${c.countryName.es}`,
                    en: `View trials in ${c.countryName.en}`,
                  })}
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>

        <section className="bg-[#121715] border border-white/[0.1] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="jl-display text-lg font-bold text-[#ECEAE4]">
              {pickLocalized(locale, {
                es: '¿Sos futbolista libre, jugadora o integrante de Cuerpo Técnico?',
                en: 'Are you a free-agent player or coaching staff professional?',
              })}
            </h2>
            <p className="text-xs text-[#A0A8A3]">
              {pickLocalized(locale, {
                es: 'Creá tu ficha técnica digital con video y código QR gratis para postularte en 1 clic a clubes de cualquier país.',
                en: 'Create your free digital profile with highlight video and QR card to apply in 1 click to clubs in any country.',
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href={localizePathname('/registro', locale)}
              className="px-5 py-2.5 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
            >
              {pickLocalized(locale, { es: 'Crear ficha gratis', en: 'Create free profile' })}
            </Link>
            <Link
              href={localizePathname('/empleos', locale)}
              className="px-5 py-2.5 border border-white/[0.16] text-[#ECEAE4] hover:border-[#22C55E] text-xs font-semibold"
            >
              {pickLocalized(locale, { es: 'Ver todas las convocatorias', en: 'Browse all trials' })}
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
