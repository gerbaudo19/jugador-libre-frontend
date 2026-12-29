import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getPlayerPositionHubBySlug,
  PLAYER_POSITION_HUBS,
  PlayerPositionHub,
} from '../../../data/player-position-hubs';
import { JugadoresClientView } from '../JugadoresClientView';
import { BreadcrumbTrail } from '../../../components/seo/BreadcrumbTrail';
import { safeJsonLd } from '../../../lib/json-ld';
import { fetchApiFromServer } from '../../../lib/server-fetch';
import { DirectoryPlayerItem } from '../../../types/player';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../../i18n/seo';
import { localizePathname } from '../../../i18n/types';
import { Shield, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function fetchHubPlayers(
  hub: PlayerPositionHub
): Promise<{ items: DirectoryPlayerItem[]; total: number }> {
  const qs = new URLSearchParams({
    isStaff: 'false',
    gender: 'masculino',
    limit: '15',
  });
  if (hub.filterPosition) qs.set('primaryPosition', hub.filterPosition);
  if (hub.filterMaxAge) qs.set('maxAge', String(hub.filterMaxAge));
  if (hub.filterEuPassport) qs.set('hasEuPassport', 'true');

  const json = await fetchApiFromServer<{
    data?: DirectoryPlayerItem[] | { items?: DirectoryPlayerItem[]; total?: number };
    total?: number;
  }>(`/players/directory?${qs.toString()}`);

  if (!json) return { items: [], total: 0 };
  const items = Array.isArray(json.data)
    ? json.data
    : Array.isArray(json.data?.items)
    ? json.data.items
    : [];
  const total =
    typeof json.total === 'number'
      ? json.total
      : typeof (json.data as any)?.total === 'number'
      ? (json.data as any).total
      : items.length;
  return { items, total };
}

export async function generateMetadata({
  params,
}: {
  params: { posicion: string };
}): Promise<Metadata> {
  const hub = getPlayerPositionHubBySlug(params.posicion);
  if (!hub) {
    return { title: 'No encontrado' };
  }

  const locale = getServerLocale();
  const alternates = buildLanguageAlternates(`/jugadores/${hub.slug}`, locale);
  const title = pickLocalized(locale, hub.title);
  const description = pickLocalized(locale, hub.description);

  return {
    title,
    description,
    keywords: hub.keywords,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title: `${title} | Jugador Libre`,
      description,
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

export default async function JugadoresPosicionHubPage({
  params,
}: {
  params: { posicion: string };
}) {
  const hub = getPlayerPositionHubBySlug(params.posicion);
  if (!hub) {
    notFound();
  }

  const locale = getServerLocale();
  const isEn = locale === 'en';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const { items, total } = await fetchHubPlayers(hub);
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (p: string) => localizePathname(p, locale);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pickLocalized(locale, hub.h1),
    description: pickLocalized(locale, hub.description),
    numberOfItems: items.length,
    itemListElement: items.slice(0, 15).map((p, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Person',
        name: `${p.first_name} ${p.last_name}`.trim(),
        jobTitle: p.primary_position,
        url: buildLocalizedUrl(`/perfil/${p.user_id || p.id}`, locale, baseUrl),
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        <BreadcrumbTrail
          items={[
            {
              name: tx('Inicio', 'Home'),
              href: lp('/'),
              absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
            },
            {
              name: tx('Jugadores Libres', 'Free Agent Players'),
              href: lp('/jugadores'),
              absoluteUrl: buildLocalizedUrl('/jugadores', locale, baseUrl),
            },
            {
              name: pickLocalized(locale, hub.shortLabel),
              href: lp(`/jugadores/${hub.slug}`),
              absoluteUrl: buildLocalizedUrl(`/jugadores/${hub.slug}`, locale, baseUrl),
            },
          ]}
        />
      </div>

      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#22C55E] mb-2">
                <Shield className="w-3.5 h-3.5" />
                <span>
                  {tx('Captación por puesto · Fichas con video', 'Position Scouting · Video Profiles')}
                </span>
              </span>
              <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-[#ECEAE4]">
                {pickLocalized(locale, hub.h1)}
              </h1>
              <p className="text-sm sm:text-base text-[#A0A8A3] mt-3 leading-relaxed">
                {pickLocalized(locale, hub.answerFirst)}
              </p>
            </div>

            <Link
              href={lp('/para-clubes')}
              className="px-4 py-2.5 bg-[#121715] hover:bg-[#16211B] border border-[#22C55E]/40 text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 shrink-0 self-start md:self-end transition-colors"
            >
              <span>{tx('¿Sos club o agente? Publicar gratis', 'Club or agent? Post free')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#22C55E]" />
            </Link>
          </div>

          {/* Navegación rápida entre todos los hubs de posición */}
          <nav
            aria-label={tx('Otras posiciones de scouting', 'Other scouting positions')}
            className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]"
          >
            <Link
              href={lp('/jugadores')}
              className="px-3 py-1.5 bg-[#121715] border border-white/[0.1] text-xs text-[#A0A8A3] hover:text-[#ECEAE4]"
            >
              {tx('Todos los puestos', 'All positions')}
            </Link>
            {PLAYER_POSITION_HUBS.map((item) => {
              const active = item.slug === hub.slug;
              return (
                <Link
                  key={item.slug}
                  href={lp(`/jugadores/${item.slug}`)}
                  className={`px-3 py-1.5 border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E]'
                      : 'bg-[#121715] text-[#A0A8A3] border-white/[0.1] hover:text-[#ECEAE4]'
                  }`}
                >
                  {pickLocalized(locale, item.shortLabel)}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <JugadoresClientView
        initialGender="masculino"
        initialPlayers={items}
        initialTotal={total}
        initialPosition={hub.filterPosition || ''}
        initialMaxAge={hub.filterMaxAge}
        initialEuPassport={Boolean(hub.filterEuPassport)}
        hideHeroHeader={true}
        storageKeySuffix={hub.slug}
      />
    </div>
  );
}
