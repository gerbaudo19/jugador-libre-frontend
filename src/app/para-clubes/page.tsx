import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import { safeJsonLd } from '../../lib/json-ld';
import { fetchApiFromServer } from '../../lib/server-fetch';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../i18n/seo';
import { localizePathname } from '../../i18n/types';
import {
  Shield,
  Users,
  ClipboardList,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
  Building2,
  Video,
  Globe,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface B2bStats {
  playersCount: number;
  womenPlayersCount: number;
  staffCount: number;
  clubsCount: number;
  activeJobsCount: number;
}

async function fetchB2bStats(): Promise<B2bStats> {
  const json = await fetchApiFromServer<{ data?: B2bStats }>('/scouts/b2b-stats');
  return (
    json?.data || {
      playersCount: 0,
      womenPlayersCount: 0,
      staffCount: 0,
      clubsCount: 0,
      activeJobsCount: 0,
    }
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/para-clubes', locale);
  const title = pickLocalized(locale, {
    es: 'Scouting para Clubes, Academias y Representantes: Buscar Jugadores Libres Gratis',
    en: 'Football Club & Scout Platform: Find Free Agent Players & Post Trials Free',
  });
  const description = pickLocalized(locale, {
    es: 'Publicá pruebas de jugadores y ofertas de club gratis, filtrá futbolistas libres por puesto, edad, altura y pasaporte UE, recibí postulaciones en tu ATS y compartí carpetas con tu cuerpo técnico.',
    en: 'Post open football trials and squad vacancies for free, filter free-agent players by position, age, height, and EU passport, manage applicants in an ATS, and share scouting shortlists.',
  });

  return {
    title,
    description,
    keywords: [
      'buscar jugadores libres',
      'publicar prueba de futbol gratis',
      'plataforma scouting futbol',
      'base de datos futbolistas libres',
      'captacion de jugadores para clubes',
      'cuerpo tecnico futbol vacantes',
    ],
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

export default async function ParaClubesPage() {
  const locale = getServerLocale();
  const isEn = locale === 'en';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const stats = await fetchB2bStats();

  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (p: string) => localizePathname(p, locale);

  const faqs = [
    {
      q: tx(
        '¿Tiene costo registrar un club, academia o agencia y publicar pruebas?',
        'Is it free for a club, academy, or agency to register and post trials?'
      ),
      a: tx(
        'Sí, es 100% gratuito. Podés crear la cuenta institucional de tu club o agencia, publicar convocatorias abiertas u ofertas directas de plantel/staff y gestionar postulantes en tu embudo ATS sin comisiones.',
        'Yes, it is 100% free. You can create an institutional account, post open trials or direct squad/staff vacancies, and manage applicants in your ATS pipeline with zero commission fees.'
      ),
    },
    {
      q: tx(
        '¿Cómo funciona la carpeta compartible (Shortlist) para el DT o Comisión Directiva?',
        'How does the shareable Scouting Shortlist work for head coaches or board members?'
      ),
      a: tx(
        'En el directorio de jugadores, jugadoras o cuerpo técnico podés marcar perfiles con "+ Carpeta" y generar un enlace limpio imprimible en PDF con biometría, trayectoria y videos para enviarlo por WhatsApp a tu cuerpo técnico.',
        'Across the players, women players, and coaching staff directories, click "+ Shortlist" on any card to generate a clean, printable PDF link with biometrics, club history, and video highlights ready to share via WhatsApp.'
      ),
    },
    {
      q: tx(
        '¿Cuánto tardo en publicar mi primera búsqueda deportiva?',
        'How fast can I publish my first trial or player search?'
      ),
      a: tx(
        'Menos de 2 minutos. En /empleos/nueva completás el nombre de tu institución, ciudad/país y los requisitos deportivos en un único envío sin pasos previos bloqueantes.',
        'Under 2 minutes. On /empleos/nueva you fill in your organization name, city/country, and sporting criteria in a single submission without multi-page setup walls.'
      ),
    },
  ];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: tx(
        'Jugador Libre — Plataforma de Scouting y Captación para Clubes',
        'Jugador Libre — Football Scouting & Recruitment Platform for Clubs'
      ),
      serviceType: 'Sports Talent Recruitment & ATS',
      provider: {
        '@type': 'Organization',
        name: 'Jugador Libre',
        url: baseUrl,
      },
      url: buildLocalizedUrl('/para-clubes', locale, baseUrl),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'ARS',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  const quickPositionLinks = [
    { slug: 'arqueros', es: 'Arqueros libres', en: 'Free-agent Goalkeepers' },
    { slug: 'defensores', es: 'Defensores centrales', en: 'Center-Backs' },
    { slug: 'laterales', es: 'Laterales', en: 'Full-Backs' },
    { slug: 'volantes', es: 'Mediocampistas', en: 'Midfielders' },
    { slug: 'delanteros', es: 'Delanteros', en: 'Strikers & Forwards' },
    { slug: 'sub-20', es: 'Proyección Sub-20', en: 'U-20 Prospects' },
    { slug: 'sub-18', es: 'Juveniles Sub-18', en: 'U-18 Youth' },
    { slug: 'pasaporte-ue', es: 'Con Pasaporte UE', en: 'EU Passport Holders' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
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
              name: tx('Para Clubes y Captadores', 'For Clubs & Scouts'),
              href: lp('/para-clubes'),
              absoluteUrl: buildLocalizedUrl('/para-clubes', locale, baseUrl),
            },
          ]}
        />
      </div>

      {/* Hero B2B */}
      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-12">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#121715] border border-[#22C55E]/35 text-[#22C55E] text-xs font-mono uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {tx(
                  'Captación Directa · Sin Intermediarios · 100% Gratis',
                  'Direct Scouting · Zero Middlemen · 100% Free'
                )}
              </span>
            </span>

            <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-[#ECEAE4]">
              {tx(
                'Reclutá futbolistas libres, jugadoras y cuerpo técnico con datos reales y video',
                'Recruit free-agent players, women footballers, and coaching staff with real data & video'
              )}
            </h1>

            <p className="text-sm sm:text-base text-[#A0A8A3] leading-relaxed">
              {tx(
                'Diseñado para secretarías técnicas, coordinadores de inferiores, academias y agencias. Publicá convocatorias en 1 paso, recibí fichas técnicas filtradas en tu propio embudo ATS y armá carpetas PDF compartibles para tu cuerpo técnico.',
                'Built for sporting directors, youth academy coordinators, clubs, and agencies. Post open trials in 1 step, review verified profiles in your ATS pipeline, and export PDF shortlists for your coaching staff.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={lp('/registro?role=scout')}
                data-testid="cta-b2b-register-club"
                className="px-6 py-3.5 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>{tx('Registrar mi Club o Agencia gratis', 'Register Club or Agency Free')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={lp('/empleos/nueva')}
                className="px-5 py-3.5 border border-white/[0.16] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <ClipboardList className="w-4 h-4 text-[#22C55E]" />
                <span>{tx('Publicar búsqueda en 1 paso', 'Post Vacancy in 1 Step')}</span>
              </Link>

              <Link
                href={lp('/clubes')}
                className="px-5 py-3.5 border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#A0A8A3] hover:text-[#ECEAE4] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>{tx('Ver directorio de clubes', 'Browse registered clubs')}</span>
              </Link>
            </div>
          </div>

          {/* Métricas Reales en Vivo */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10">
            <div className="p-5 bg-[#121715] border border-white/[0.09]">
              <span className="block text-[11px] font-mono uppercase text-[#A0A8A3]">
                {tx('Jugadores activos', 'Active Men Players')}
              </span>
              <span className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tabular-nums mt-1 block">
                {stats.playersCount}
              </span>
              <Link href={lp('/jugadores')} className="text-xs text-[#22C55E] hover:underline mt-2 inline-block">
                {tx('Explorar padrón →', 'Browse directory →')}
              </Link>
            </div>

            <div className="p-5 bg-[#121715] border border-white/[0.09]">
              <span className="block text-[11px] font-mono uppercase text-[#A0A8A3]">
                {tx('Fútbol Femenino', 'Women Players')}
              </span>
              <span className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tabular-nums mt-1 block">
                {stats.womenPlayersCount}
              </span>
              <Link href={lp('/jugadoras')} className="text-xs text-[#22C55E] hover:underline mt-2 inline-block">
                {tx('Explorar jugadoras →', 'Browse women →')}
              </Link>
            </div>

            <div className="p-5 bg-[#121715] border border-white/[0.09]">
              <span className="block text-[11px] font-mono uppercase text-[#A0A8A3]">
                {tx('DTs y Staff Técnico', 'Coaches & Staff')}
              </span>
              <span className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tabular-nums mt-1 block">
                {stats.staffCount}
              </span>
              <Link href={lp('/profesionales')} className="text-xs text-[#22C55E] hover:underline mt-2 inline-block">
                {tx('Explorar staff →', 'Browse staff →')}
              </Link>
            </div>

            <div className="p-5 bg-[#121715] border border-white/[0.09]">
              <span className="block text-[11px] font-mono uppercase text-[#A0A8A3]">
                {tx('Clubes y Agencias', 'Clubs & Agencies')}
              </span>
              <span className="jl-display text-2xl sm:text-3xl font-bold text-[#22C55E] tabular-nums mt-1 block">
                {stats.clubsCount}
              </span>
              <Link href={lp('/clubes')} className="text-xs text-[#22C55E] hover:underline mt-2 inline-block">
                {tx('Ver instituciones →', 'View clubs →')}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-14">
        {/* Búsqueda Rápida por Puesto para Secretarías Técnicas */}
        <section className="space-y-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#22C55E]">
              {tx('Acceso rápido por puesto', 'Direct search by position')}
            </span>
            <h2 className="jl-display text-2xl font-bold text-[#ECEAE4] mt-1">
              {tx('¿Qué perfil necesita cubrir tu plantel hoy?', 'Which position does your squad need today?')}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickPositionLinks.map((pos) => (
              <Link
                key={pos.slug}
                href={lp(`/jugadores/${pos.slug}`)}
                className="p-4 bg-[#121715] hover:bg-[#161D1A] border border-white/[0.09] hover:border-[#22C55E]/50 flex items-center justify-between gap-2 transition-colors group"
              >
                <span className="text-xs sm:text-sm font-semibold text-[#ECEAE4] group-hover:text-[#22C55E]">
                  {isEn ? pos.en : pos.es}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#6D7671] group-hover:text-[#22C55E]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Las 4 herramientas B2B */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 bg-[#121715] border border-white/[0.09] space-y-3">
            <div className="w-10 h-10 bg-[#16211B] border border-[#22C55E]/30 flex items-center justify-center">
              <Video className="w-5 h-5 text-[#22C55E]" />
            </div>
            <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
              {tx('1. Filtros biométricos, pierna hábil y video real', '1. Biometric filters, preferred foot & video highlights')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
              {tx(
                'Olvidate de revisar cientos de mensajes desordenados por Instagram. Filtrá al instante por puesto específico, edad, estatura mínima, pierna hábil, disponibilidad para viajar, pasaporte comunitario europeo y videos de jugadas.',
                'Stop digging through hundreds of unstructured social DMs. Filter instantly by primary position, age, minimum height, preferred foot, relocation availability, EU passport, and verified video reels.'
              )}
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-[#121715] border border-white/[0.09] space-y-3">
            <div className="w-10 h-10 bg-[#16211B] border border-[#22C55E]/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#22C55E]" />
            </div>
            <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
              {tx('2. Embudo ATS Deportivo e invitación a 1 clic', '2. Sporting ATS Pipeline & 1-Click Trial Invitations')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
              {tx(
                'Al publicar una oferta o prueba, cada futbolista se postula con su Ficha Técnica estandarizada. Clasificá candidatos en Recibidos, En revisión, Preseleccionados o Citados a prueba, o invitá jugadores directamente desde su perfil.',
                'When you post a trial or squad vacancy, players apply with standardized profiles. Move candidates across Received, Under Review, Shortlisted, or Trial Invited, or invite talent directly from their profile.'
              )}
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-[#121715] border border-white/[0.09] space-y-3">
            <div className="w-10 h-10 bg-[#16211B] border border-[#22C55E]/30 flex items-center justify-center">
              <FolderKanban className="w-5 h-5 text-[#22C55E]" />
            </div>
            <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
              {tx('3. Carpetas / Shortlists PDF para Comisión Directiva', '3. Shareable PDF Shortlists for Coaches & Board Members')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
              {tx(
                'Seleccioná 3, 5 o 10 futbolistas en el explorador y generá una carpeta limpia compartible por link o descargable en PDF con todos sus datos y videos listos para presentar al Director Técnico o Presidente.',
                'Select 3, 5, or 10 players in the directory and generate a clean shareable link or printable PDF dossier with full stats and video links ready to present to your Head Coach or Club President.'
              )}
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-[#121715] border border-white/[0.09] space-y-3">
            <div className="w-10 h-10 bg-[#16211B] border border-[#22C55E]/30 flex items-center justify-center">
              <Globe className="w-5 h-5 text-[#22C55E]" />
            </div>
            <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
              {tx('4. Alcance internacional y perfil público verificado', '4. International reach & verified public club profile')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
              {tx(
                'Tu institución obtiene una página oficial en nuestro Directorio de Clubes (/clubes) con escudo, categoría competitiva y todas tus convocatorias activas indexadas en Google for Jobs.',
                'Your organization receives an official profile in our Public Clubs Directory (/clubes) showcasing your crest, competition tier, and active vacancies automatically indexed on Google for Jobs.'
              )}
            </p>
          </div>
        </section>

        {/* Preguntas frecuentes B2B */}
        <section className="space-y-4">
          <h2 className="jl-display text-2xl font-bold text-[#ECEAE4]">
            {tx('Preguntas frecuentes de clubes y captadores', 'Frequently asked questions for clubs & scouts')}
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details
                key={i}
                open={i === 0}
                className="bg-[#121715] border border-white/[0.09] p-5 group"
              >
                <summary className="font-semibold text-sm text-[#ECEAE4] cursor-pointer list-none flex items-center justify-between gap-3">
                  <span>{f.q}</span>
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                </summary>
                <p className="text-xs sm:text-sm text-[#A0A8A3] mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
