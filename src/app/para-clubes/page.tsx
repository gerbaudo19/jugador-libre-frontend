import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import {
  B2bHeroScoutingSimulator,
  B2bInteractiveTimeline,
} from '../../components/b2b/ParaClubesVisualClient';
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
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Plus,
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

/** Gráfico SVG Dot-Matrix 01: Columnas biométricas por puesto (inspirado en SYBIOSME) */
function DotMatrixBarsGraphic() {
  const cols = [
    { label: 'POR', activeDots: 5 },
    { label: 'DFC', activeDots: 6 },
    { label: 'LAT', activeDots: 4 },
    { label: 'MC', activeDots: 6 },
    { label: 'DEL', activeDots: 5 },
  ];
  return (
    <svg
      viewBox="0 0 220 92"
      className="w-full h-24"
      role="img"
      aria-label="Dot-matrix biometric distribution"
    >
      {cols.map((col, cIdx) => {
        const baseX = 18 + cIdx * 42;
        return (
          <g key={col.label}>
            {[0, 1, 2, 3, 4, 5].map((row) => {
              const isLit = 6 - row <= col.activeDots;
              return [0, 1, 2].map((subCol) => (
                <circle
                  key={`${row}-${subCol}`}
                  cx={baseX + subCol * 7}
                  cy={10 + row * 9.5}
                  r={2.1}
                  fill={isLit ? '#22C55E' : 'rgba(236,234,228,0.16)'}
                />
              ));
            })}
            <text
              x={baseX + 7}
              y={83}
              textAnchor="middle"
              fill="#8A948E"
              fontSize="8.5"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {col.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Gráfico SVG Dot-Matrix 02: Nodos conectados del embudo ATS */
function DotMatrixFunnelGraphic() {
  const stages = [
    { x: 24, rows: 5, active: false, num: '28' },
    { x: 78, rows: 4, active: false, num: '11' },
    { x: 132, rows: 3, active: true, num: '05' },
    { x: 186, rows: 2, active: true, num: '03' },
  ];
  return (
    <svg
      viewBox="0 0 220 92"
      className="w-full h-24"
      role="img"
      aria-label="ATS recruitment funnel matrix"
    >
      <line
        x1="32"
        y1="38"
        x2="190"
        y2="38"
        stroke="rgba(34,197,94,0.35)"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {stages.map((st) => (
        <g key={st.x}>
          {Array.from({ length: st.rows }).map((_, rIdx) => {
            const offsetY = 38 - ((st.rows - 1) * 9) / 2 + rIdx * 9;
            return [0, 1].map((dx) => (
              <circle
                key={`${rIdx}-${dx}`}
                cx={st.x + dx * 8}
                cy={offsetY}
                r={2.4}
                fill={st.active ? '#22C55E' : 'rgba(236,234,228,0.42)'}
              />
            ));
          })}
          <text
            x={st.x + 4}
            y={82}
            textAnchor="middle"
            fill={st.active ? '#22C55E' : '#8A948E'}
            fontSize="9"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {st.num}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Gráfico SVG Dot-Matrix 03: Matriz comparativa de Carpeta Shortlist PDF */
function DotMatrixShortlistGraphic() {
  return (
    <svg
      viewBox="0 0 220 92"
      className="w-full h-24"
      role="img"
      aria-label="Printable PDF shortlist comparison matrix"
    >
      {[0, 1, 2].map((row) => {
        const y = 18 + row * 24;
        return (
          <g key={row}>
            <rect
              x="12"
              y={y - 8}
              width="196"
              height="18"
              fill="rgba(236,234,228,0.04)"
              stroke="rgba(236,234,228,0.12)"
              strokeWidth="1"
            />
            <circle cx="24" cy={y + 1} r="3.2" fill="#22C55E" />
            {Array.from({ length: 12 }).map((_, d) => (
              <circle
                key={d}
                cx={42 + d * 9}
                cy={y + 1}
                r="1.7"
                fill={d < 8 - row ? 'rgba(236,234,228,0.65)' : 'rgba(236,234,228,0.18)'}
              />
            ))}
            <rect
              x="166"
              y={y - 4}
              width="34"
              height="10"
              fill="rgba(34,197,94,0.18)"
              stroke="rgba(34,197,94,0.5)"
              strokeWidth="0.8"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Gráfico SVG Dot-Matrix 04: Red internacional de captación */
function DotMatrixGlobalGraphic() {
  const coords = [
    [28, 56, true],
    [46, 66, true],
    [54, 48, false],
    [104, 26, true],
    [116, 22, true],
    [126, 30, true],
    [114, 38, false],
    [156, 34, false],
    [176, 48, true],
  ] as const;

  return (
    <svg
      viewBox="0 0 220 92"
      className="w-full h-24"
      role="img"
      aria-label="International scouting network between South America and Europe"
    >
      {Array.from({ length: 7 }).map((_, r) =>
        Array.from({ length: 18 }).map((__, c) => (
          <circle
            key={`${r}-${c}`}
            cx={16 + c * 11}
            cy={14 + r * 11}
            r="1.15"
            fill="rgba(236,234,228,0.13)"
          />
        ))
      )}
      <path
        d="M 46 66 Q 82 18 116 22"
        fill="none"
        stroke="#22C55E"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />
      <path
        d="M 28 56 Q 76 28 126 30"
        fill="none"
        stroke="rgba(34,197,94,0.5)"
        strokeWidth="1"
      />
      {coords.map(([cx, cy, highlight], idx) => (
        <g key={idx}>
          {highlight && (
            <circle cx={cx} cy={cy} r="6" fill="rgba(34,197,94,0.18)" />
          )}
          <circle
            cx={cx}
            cy={cy}
            r={highlight ? 2.8 : 2}
            fill={highlight ? '#22C55E' : '#ECEAE4'}
          />
        </g>
      ))}
    </svg>
  );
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
    { code: 'POR', slug: 'arqueros', es: 'Arqueros libres', en: 'Free-agent Goalkeepers' },
    { code: 'DFC', slug: 'defensores', es: 'Defensores centrales', en: 'Center-Backs' },
    { code: 'LAT', slug: 'laterales', es: 'Laterales', en: 'Full-Backs' },
    { code: 'MC', slug: 'volantes', es: 'Mediocampistas', en: 'Midfielders' },
    { code: 'DEL', slug: 'delanteros', es: 'Delanteros', en: 'Strikers & Forwards' },
    { code: 'U20', slug: 'sub-20', es: 'Proyección Sub-20', en: 'U-20 Prospects' },
    { code: 'U18', slug: 'sub-18', es: 'Juveniles Sub-18', en: 'U-18 Youth' },
    { code: 'UE', slug: 'pasaporte-ue', es: 'Con Pasaporte UE', en: 'EU Passport Holders' },
  ];

  const staffDepartments = [
    {
      slug: 'cuerpo-tecnico',
      es: 'Cuerpo Técnico (DT / AC / PF)',
      en: 'Coaching Staff (HC / Assistant / Fitness)',
    },
    {
      slug: 'scouting',
      es: 'Scouting & Videoanálisis',
      en: 'Scouting & Video Analysis',
    },
    {
      slug: 'cuerpo-medico',
      es: 'Cuerpo Médico & Kinesiología',
      en: 'Medical & Physiotherapy',
    },
    {
      slug: 'logistica',
      es: 'Utilería & Logística de Campo',
      en: 'Kit Management & Field Ops',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* =====================================================================
          CAPÍTULO 1: HERO ASIMÉTRICO DOT-MATRIX + SIMULADOR VIVO + MÉTRICAS
         ===================================================================== */}
      <header
        data-nav-theme="dark"
        className="jl-dot-grid-dark border-b border-white/[0.1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-14 sm:pb-20">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-6 sm:pt-10">
            {/* Columna izquierda: Titular Two-Tone + Badge Inline + CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[#0E1412] border border-white/[0.14] text-xs font-mono uppercase tracking-wider text-[#ECEAE4]">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                <span>
                  {tx(
                    'Captación Directa · Sin Intermediarios',
                    'Direct Club Scouting · Zero Middlemen'
                  )}
                </span>
              </div>

              <h1 className="jl-display text-3xl sm:text-5xl xl:text-[3.35rem] font-bold tracking-[-0.035em] leading-[1.04]">
                <span className="text-[#ECEAE4]">
                  {tx('Reclutá talento libre ', 'Recruit free-agent talent ')}
                </span>
                <span className="inline-flex items-center gap-1.5 align-middle px-2.5 py-1 mx-0.5 bg-[#122118] border border-[#22C55E]/45 text-[#22C55E] text-xs sm:text-sm font-mono uppercase tracking-normal">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{tx('100% Gratis', '100% Free')}</span>
                </span>{' '}
                <span className="text-[#7E8883]">
                  {tx(
                    'con biometría real, video y tu propio embudo ATS.',
                    'with verified biometrics, match video, and your own ATS.'
                  )}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#A0A8A3] leading-relaxed max-w-xl">
                {tx(
                  'Diseñado para secretarías técnicas, coordinadores de inferiores, clubes y agencias en Argentina, América y Europa. Publicá convocatorias en 1 paso, filtrá futbolistas masculinos, jugadoras y staff, y exportá carpetas PDF listas para el DT.',
                  'Engineered for sporting directors, academy coordinators, clubs, and agencies across the Americas and Europe. Publish open trials in 1 step, filter men’s players, women footballers, and coaching staff, and export printable PDF shortlists.'
                )}
              </p>

              {/* CTAs estilo SYBIOSME con badge circular de flecha */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={lp('/registro?role=scout')}
                  data-testid="cta-b2b-register-club"
                  className="pl-5 pr-2.5 py-2.5 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs sm:text-sm inline-flex items-center gap-3 transition-colors"
                >
                  <span>
                    {tx('Registrar mi Club o Agencia gratis', 'Register Club or Agency Free')}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#0A0D0C] text-[#ECEAE4] inline-flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>

                <Link
                  href={lp('/empleos/nueva')}
                  className="px-5 py-3.5 border border-white/[0.18] bg-[#0E1412] hover:bg-[#161F1B] text-[#ECEAE4] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <ClipboardList className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>{tx('Publicar búsqueda en 1 paso', 'Post Vacancy in 1 Step')}</span>
                </Link>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8A948E] font-mono">
                <Link
                  href={lp('/clubes')}
                  className="inline-flex items-center gap-1.5 text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>
                    {tx(
                      `Ver directorio de clubes verificados (${stats.clubsCount}) →`,
                      `Browse verified clubs directory (${stats.clubsCount}) →`
                    )}
                  </span>
                </Link>
                <span>•</span>
                <span>
                  {tx(
                    `${stats.activeJobsCount} convocatorias activas hoy`,
                    `${stats.activeJobsCount} active trials & vacancies`
                  )}
                </span>
              </div>
            </div>

            {/* Columna derecha: Simulador Vivo con Fotos Reales (Monumental / Champions / Premier) */}
            <div className="lg:col-span-6">
              <B2bHeroScoutingSimulator locale={locale} stats={stats} />
            </div>
          </div>

          {/* Cinta arquitectónica de métricas reales en vivo */}
          <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 border border-white/[0.12] bg-[#0A0E0C]/95 divide-y lg:divide-y-0 divide-x divide-white/[0.1]">
            <Link
              href={lp('/jugadores')}
              className="p-5 sm:p-6 hover:bg-[#111815] transition-colors group block"
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#8A948E]">
                <span>01 · {tx('Fútbol Masculino', 'Men Players')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6D7671] group-hover:text-[#22C55E]" />
              </div>
              <span className="jl-display text-3xl sm:text-4xl font-bold text-[#ECEAE4] tabular-nums mt-2 block">
                {stats.playersCount}
              </span>
              <span className="text-xs text-[#22C55E] mt-2 inline-block">
                {tx('Explorar padrón →', 'Browse directory →')}
              </span>
            </Link>

            <Link
              href={lp('/jugadoras')}
              className="p-5 sm:p-6 hover:bg-[#111815] transition-colors group block"
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#8A948E]">
                <span>02 · {tx('Fútbol Femenino', 'Women Players')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6D7671] group-hover:text-[#22C55E]" />
              </div>
              <span className="jl-display text-3xl sm:text-4xl font-bold text-[#ECEAE4] tabular-nums mt-2 block">
                {stats.womenPlayersCount}
              </span>
              <span className="text-xs text-[#22C55E] mt-2 inline-block">
                {tx('Explorar jugadoras →', 'Browse women →')}
              </span>
            </Link>

            <Link
              href={lp('/profesionales')}
              className="p-5 sm:p-6 hover:bg-[#111815] transition-colors group block"
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#8A948E]">
                <span>03 · {tx('DTs y Staff', 'Coaches & Staff')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6D7671] group-hover:text-[#22C55E]" />
              </div>
              <span className="jl-display text-3xl sm:text-4xl font-bold text-[#ECEAE4] tabular-nums mt-2 block">
                {stats.staffCount}
              </span>
              <span className="text-xs text-[#22C55E] mt-2 inline-block">
                {tx('Explorar 5 áreas →', 'Explore 5 depts →')}
              </span>
            </Link>

            <Link
              href={lp('/clubes')}
              className="p-5 sm:p-6 hover:bg-[#111815] transition-colors group block"
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#8A948E]">
                <span>04 · {tx('Clubes y Agencias', 'Clubs & Agencies')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6D7671] group-hover:text-[#22C55E]" />
              </div>
              <span className="jl-display text-3xl sm:text-4xl font-bold text-[#22C55E] tabular-nums mt-2 block">
                {stats.clubsCount}
              </span>
              <span className="text-xs text-[#22C55E] mt-2 inline-block">
                {tx('Ver instituciones →', 'View clubs →')}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================================
          CAPÍTULO 2: BENTO 2x2 DOT-MATRIX + TIMELINE INTERACTIVO DE 4 ETAPAS
         ===================================================================== */}
      <section
        data-nav-theme="dark"
        className="bg-[#070908] border-b border-white/[0.1] py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16 sm:space-y-20">
          {/* Encabezado Two-Tone + Grilla Bento 2x2 estilo SYBIOSME */}
          <div className="space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-[#22C55E]">
                • 01/04 · {tx('Infraestructura de Secretaría Técnica', 'Sporting Department Stack')}
              </span>
              <h2 className="jl-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08]">
                <span className="text-[#ECEAE4]">
                  {tx(
                    'Cuatro herramientas de captación profesional. ',
                    'Four professional scouting tools. '
                  )}
                </span>
                <span className="text-[#7E8883]">
                  {tx(
                    'Diseñadas para decidir con datos y video real.',
                    'Built to decide with real data and match video.'
                  )}
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Bento 01 con Foto Real UEFA Champions League */}
              <article className="border border-white/[0.12] bg-[#0B0F0D] overflow-hidden flex flex-col justify-between">
                <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-white/[0.1]">
                  <div className="sm:col-span-6 p-4 jl-dot-grid-panel flex items-center">
                    <DotMatrixBarsGraphic />
                  </div>
                  <div className="sm:col-span-6 relative aspect-[16/10] sm:aspect-auto min-h-[9.5rem] bg-[#050706] overflow-hidden border-t sm:border-t-0 sm:border-l border-white/[0.1]">
                    <img
                      src="/images/b2b/europa-champions-cancha.jpg"
                      alt={tx(
                        'Futbolistas profesionales saliendo al campo en cuartos de final de la UEFA Champions League',
                        'Professional footballers stepping onto the pitch in the UEFA Champions League quarter-finals'
                      )}
                      width={1200}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0B0F0D]/80 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-2 left-2.5 text-[10px] font-mono text-white/80">
                      UEFA Champions League · CC BY 2.0
                    </span>
                  </div>
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                    01 · {tx('Búsqueda Paramétrica', 'Parametric Search')}
                  </span>
                  <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
                    {tx(
                      'Filtros biométricos, pierna hábil y video real',
                      'Biometric filters, preferred foot & video highlights'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                    {tx(
                      'Olvidate de revisar mensajes desordenados por Instagram. Filtrá al instante por puesto específico, edad, estatura mínima, pierna hábil, pasaporte comunitario europeo y videos de jugadas.',
                      'Stop digging through unstructured social DMs. Filter instantly by primary position, age, minimum height, preferred foot, EU passport, and verified match highlight reels.'
                    )}
                  </p>
                </div>
              </article>

              {/* Bento 02: Embudo ATS */}
              <article className="border border-white/[0.12] bg-[#0B0F0D] overflow-hidden flex flex-col justify-between">
                <div className="p-4 jl-dot-grid-panel border-b border-white/[0.1] min-h-[9.5rem] flex items-center">
                  <DotMatrixFunnelGraphic />
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                    02 · {tx('Gestión de Postulantes', 'Applicant Tracking System')}
                  </span>
                  <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
                    {tx(
                      'Embudo ATS Deportivo e invitación a 1 clic',
                      'Sporting ATS Pipeline & 1-Click Trial Invitations'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                    {tx(
                      'Al publicar una oferta o prueba, cada futbolista se postula con su Ficha Técnica estandarizada. Clasificá candidatos en Recibidos, En revisión, Preseleccionados o Citados e imprimí la Planilla de Cancha.',
                      'When you post a trial or squad vacancy, players apply with standardized profiles. Move candidates across Received, Reviewing, Shortlisted, or Trial Invited and print your Pitch Evaluation Sheet.'
                    )}
                  </p>
                </div>
              </article>

              {/* Bento 03: Carpetas Shortlist PDF */}
              <article className="border border-white/[0.12] bg-[#0B0F0D] overflow-hidden flex flex-col justify-between">
                <div className="p-4 jl-dot-grid-panel border-b border-white/[0.1] min-h-[9.5rem] flex items-center">
                  <DotMatrixShortlistGraphic />
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                    03 · {tx('Presentación Ejecutiva', 'Boardroom Dossiers')}
                  </span>
                  <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
                    {tx(
                      'Carpetas / Shortlists PDF para Comisión Directiva',
                      'Shareable PDF Shortlists for Coaches & Board Members'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                    {tx(
                      'Seleccioná 3, 5 o 10 futbolistas en el explorador y generá una carpeta limpia compartible por WhatsApp o descargable en PDF A4 con todos sus datos y videos listos para el Director Técnico.',
                      'Select 3, 5, or 10 players in the directory and generate a clean WhatsApp-shareable link or printable A4 PDF dossier with full biometrics and video links ready for your Head Coach.'
                    )}
                  </p>
                </div>
              </article>

              {/* Bento 04: Alcance Global + Foto Real La Bombonera */}
              <article className="border border-white/[0.12] bg-[#0B0F0D] overflow-hidden flex flex-col justify-between">
                <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-white/[0.1]">
                  <div className="sm:col-span-6 p-4 jl-dot-grid-panel flex items-center">
                    <DotMatrixGlobalGraphic />
                  </div>
                  <div className="sm:col-span-6 relative aspect-[16/10] sm:aspect-auto min-h-[9.5rem] bg-[#050706] overflow-hidden border-t sm:border-t-0 sm:border-l border-white/[0.1]">
                    <img
                      src="/images/b2b/argentina-estadio-noche.jpg"
                      alt={tx(
                        'Vista nocturna del campo iluminado de La Bombonera en Buenos Aires repleta de público',
                        'Night floodlit view of La Bombonera pitch and stands in Buenos Aires'
                      )}
                      width={1280}
                      height={853}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0B0F0D]/80 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-2 left-2.5 text-[10px] font-mono text-white/80">
                      La Bombonera, Buenos Aires · CC BY 2.0
                    </span>
                  </div>
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                    04 · {tx('Visibilidad Verificada', 'Verified Global Reach')}
                  </span>
                  <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
                    {tx(
                      'Alcance internacional y perfil público en /clubes',
                      'International reach & verified public profile on /clubes'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                    {tx(
                      'Tu institución obtiene una página oficial verificada en nuestro Directorio de Clubes con escudo, categoría competitiva y convocatorias indexadas automáticamente en Google for Jobs.',
                      'Your organization receives a verified profile in our Public Clubs Directory showcasing your crest, competition tier, and active trials automatically indexed on Google for Jobs.'
                    )}
                  </p>
                </div>
              </article>
            </div>
          </div>

          {/* Subcapítulo 02/04: Timeline Interactivo Paso a Paso (estilo Goalkeeper) */}
          <div className="space-y-8">
            <div className="max-w-3xl space-y-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-[#22C55E]">
                • 02/04 · {tx('Flujo Operativo en Vivo', 'Interactive Recruitment Workflow')}
              </span>
              <h2 className="jl-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08]">
                <span className="text-[#ECEAE4]">
                  {tx('De la vacante abierta al plantel ', 'From open vacancy to pitch trial ')}
                </span>
                <span className="text-[#7E8883]">
                  {tx('en cuatro etapas conectadas.', 'in four connected stages.')}
                </span>
              </h2>
            </div>

            <B2bInteractiveTimeline locale={locale} />
          </div>
        </div>
      </section>

      {/* =====================================================================
          CAPÍTULO 3: CONTRASTE CLARO DOT-GRID (#EFEFEF · data-nav-theme="light")
          Tarjetas Blancas con Cabecera Oscura Embebida (Estilo SYBIOSME)
         ===================================================================== */}
      <section
        data-nav-theme="light"
        className="jl-dot-grid-light text-[#111614] border-b border-black/[0.1] py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[#15803D] font-semibold">
              • 03/04 · {tx('Exploración Directa por Puesto y Rama', 'Direct Position & Branch Hubs')}
            </span>
            <h2 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.05]">
              <span className="text-[#111614]">
                {tx('¿Qué perfil necesita cubrir tu plantel hoy? ', 'Which role does your squad need today? ')}
              </span>
              <span className="text-[#636D68]">
                {tx(
                  'Accedé sin registro previo a cada padrón filtrado.',
                  'Explore pre-filtered directories with zero login walls.'
                )}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Tarjeta Blanca 01/02: Mapa Táctico de 8 Puestos */}
            <article className="lg:col-span-7 bg-white border border-black/[0.1] p-4 sm:p-6 flex flex-col justify-between space-y-6">
              {/* Cabecera oscura dot-matrix embebida */}
              <div className="jl-dot-grid-panel text-[#ECEAE4] p-5 sm:p-6 border border-black/[0.15] space-y-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase">
                  <span className="text-[#22C55E]">• 01/02 · {tx('Puestos Tácticos', 'Tactical Hubs')}</span>
                  <span className="text-[#A0A8A3] tabular-nums">
                    {stats.playersCount} {tx('fichas activas', 'active profiles')}
                  </span>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="jl-display text-xl sm:text-2xl font-bold text-[#ECEAE4]">
                      {tx('Búsqueda rápida por posición y edad', 'Instant scouting by position & age bracket')}
                    </h3>
                    <p className="text-xs text-[#A0A8A3] mt-1">
                      {tx(
                        'Listados indexados listos para filtrar y armar carpetas comparativas.',
                        'Pre-filtered hubs ready for biometric refinement and shortlist building.'
                      )}
                    </p>
                  </div>
                  <Link
                    href={lp('/jugadores')}
                    className="text-xs font-mono uppercase text-[#22C55E] hover:underline shrink-0"
                  >
                    {tx('Ver padrón completo →', 'Full directory →')}
                  </Link>
                </div>
              </div>

              {/* Grilla de los 8 hubs tácticos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quickPositionLinks.map((pos) => (
                  <Link
                    key={pos.slug}
                    href={lp(`/jugadores/${pos.slug}`)}
                    className="px-3.5 py-3 bg-[#F7F7F5] hover:bg-[#111614] text-[#111614] hover:text-[#ECEAE4] border border-black/[0.09] flex items-center justify-between gap-3 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-7 bg-[#111614] group-hover:bg-[#22C55E] text-[#ECEAE4] group-hover:text-[#0A0D0C] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors">
                        {pos.code}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold truncate">
                        {isEn ? pos.en : pos.es}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#636D68] group-hover:text-[#22C55E] shrink-0" />
                  </Link>
                ))}
              </div>
            </article>

            {/* Tarjeta Blanca 02/02: Fútbol Femenino & Cuerpo Técnico con Fotografías Europeas Reales */}
            <article className="lg:col-span-5 bg-white border border-black/[0.1] p-4 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="jl-dot-grid-panel text-[#ECEAE4] p-5 border border-black/[0.15] space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                  <span className="text-[#22C55E]">
                    • 02/02 · {tx('Femenino & Staff', 'Women & Pro Staff')}
                  </span>
                  <span className="text-[#A0A8A3] tabular-nums">
                    {stats.womenPlayersCount + stats.staffCount} {tx('perfiles', 'profiles')}
                  </span>
                </div>
                <h3 className="jl-display text-xl font-bold text-[#ECEAE4]">
                  {tx(
                    'Padrones dedicados para Fútbol Femenino y Cuerpo Técnico',
                    'Dedicated directories for Women’s Football & Coaching Staff'
                  )}
                </h3>
              </div>

              {/* Bloque visual Fútbol Femenino + Staff con fotos reales */}
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href={lp('/jugadoras')}
                  className="group block border border-black/[0.1] overflow-hidden bg-[#111614]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src="/images/b2b/europa-femenino-champions.jpg"
                      alt={tx(
                        'Fútbol femenino profesional en final europea UEFA Women Champions League',
                        'Women professional football in UEFA Women Champions League final'
                      )}
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3 bg-[#111614] text-[#ECEAE4] flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">
                      {tx('Fútbol Femenino', 'Women Players')}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                  </div>
                </Link>

                <Link
                  href={lp('/profesionales')}
                  className="group block border border-black/[0.1] overflow-hidden bg-[#111614]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src="/images/b2b/europa-premier-banco-dt.jpg"
                      alt={tx(
                        'Cuerpo técnico y partido profesional en Emirates Stadium de Premier League',
                        'Coaching staff and Premier League match pitch at Emirates Stadium'
                      )}
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[50%_55%] group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3 bg-[#111614] text-[#ECEAE4] flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">
                      {tx('Cuerpo Técnico', 'Coaching Staff')}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                  </div>
                </Link>
              </div>

              {/* Accesos directos a los departamentos de staff */}
              <div className="space-y-2">
                {staffDepartments.map((dept) => (
                  <Link
                    key={dept.slug}
                    href={lp(`/profesionales?departamento=${dept.slug}`)}
                    className="px-3.5 py-2.5 bg-[#F7F7F5] hover:bg-[#111614] text-[#111614] hover:text-[#ECEAE4] border border-black/[0.09] flex items-center justify-between gap-2 text-xs font-semibold transition-colors group"
                  >
                    <span className="truncate">{isEn ? dept.en : dept.es}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#636D68] group-hover:text-[#22C55E] shrink-0" />
                  </Link>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CAPÍTULO 4: FAQ EDITORIAL + ANCLA MONUMENTAL (Estilo P.O.R.T. Research)
         ===================================================================== */}
      <section data-nav-theme="dark" className="jl-dot-grid-dark py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16 sm:space-y-20">
          {/* FAQ Numerado */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-[#22C55E]">
                • 04/04 · {tx('Preguntas Frecuentes', 'Frequently Asked Questions')}
              </span>
              <h2 className="jl-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08]">
                <span className="text-[#ECEAE4]">
                  {tx('Todo claro antes de publicar. ', 'Clear answers for clubs. ')}
                </span>
                <span className="text-[#7E8883]">
                  {tx('Sin costos ocultos ni letra chica.', 'Zero hidden fees or fine print.')}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {faqs.map((f, i) => (
                <details
                  key={i}
                  open={i === 0}
                  className="bg-[#0C110F] border border-white/[0.12] p-5 sm:p-6 group"
                >
                  <summary className="font-semibold text-sm sm:text-base text-[#ECEAE4] cursor-pointer list-none flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="text-xs font-mono text-[#22C55E] mt-0.5 tabular-nums">
                        0{i + 1}
                      </span>
                      <span>{f.q}</span>
                    </div>
                    <Plus className="w-4 h-4 text-[#22C55E] shrink-0 mt-1 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-xs sm:text-sm text-[#A0A8A3] mt-3 pl-7 leading-relaxed">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Cierre Monumental con Fotografía Real Nocturna de Estadio Argentino */}
          <div className="relative border border-white/[0.14] overflow-hidden bg-[#060807]">
            <div className="absolute inset-0">
              <img
                src="/images/b2b/argentina-estadio-noche.jpg"
                alt={tx(
                  'Estadio La Bombonera iluminado de noche en jornada de fútbol sudamericano',
                  'Floodlit La Bombonera stadium pitch at night'
                )}
                width={1920}
                height={1280}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center opacity-35"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#060807] via-[#060807]/80 to-[#060807]/55"
                aria-hidden="true"
              />
            </div>

            <div className="relative px-5 sm:px-10 pt-10 sm:pt-14 pb-6 sm:pb-8 space-y-8">
              <div className="max-w-2xl space-y-5">
                <span className="inline-block px-3 py-1 bg-[#0E1412]/90 border border-[#22C55E]/40 text-[#22C55E] text-xs font-mono uppercase tracking-wider">
                  {tx('Alta Institucional Gratuita', 'Free Institutional Access')}
                </span>
                <h2 className="jl-display text-2xl sm:text-4xl font-bold text-[#ECEAE4] leading-[1.06]">
                  {tx(
                    'Sumá tu club, academia o agencia al padrón abierto de captación',
                    'Bring your club, academy, or agency to the open scouting network'
                  )}
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={lp('/registro?role=scout')}
                    className="pl-5 pr-2.5 py-2.5 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs sm:text-sm inline-flex items-center gap-3 transition-colors"
                  >
                    <span>
                      {tx('Crear cuenta de Club o Captador', 'Create Club or Scout Account')}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#0A0D0C] text-[#ECEAE4] inline-flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Link>
                  <Link
                    href={lp('/empleos/nueva')}
                    className="px-5 py-3.5 border border-white/[0.22] bg-[#0A0D0C]/85 hover:bg-[#161F1B] text-[#ECEAE4] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{tx('Publicar convocatoria ahora', 'Post trial or vacancy now')}</span>
                    <ArrowRight className="w-4 h-4 text-[#22C55E]" />
                  </Link>
                </div>
              </div>

              {/* Wordmark monumental estilo P.O.R.T. Research */}
              <div
                className="pt-4 border-t border-white/[0.12] select-none overflow-hidden"
                aria-hidden="true"
              >
                <p className="jl-display font-extrabold uppercase tracking-[-0.045em] leading-[0.88] text-white/[0.9] text-[clamp(1.75rem,6.6vw,5.6rem)]">
                  JUGADOR LIBRE · CLUBES
                </p>
              </div>
            </div>
          </div>

          {/* Créditos fotográficos de licencia abierta */}
          <p className="text-[11px] font-mono text-[#6D7671] leading-relaxed">
            {tx(
              'Fotografías reales de fútbol argentino y europeo bajo licencia Creative Commons: Estadio Monumental por Jimmy Baikovicius (CC BY-SA 2.0), La Bombonera por Steven Newton (CC BY 2.0), UEFA Champions League por gowestphoto (CC BY 2.0), UEFA Women’s Champions League por Steffen Prößdorf (CC BY-SA 4.0) y Premier League Emirates Stadium por wonker (CC BY 2.0).',
              'Authentic Argentine and European football photography under Creative Commons licenses: Estadio Monumental by Jimmy Baikovicius (CC BY-SA 2.0), La Bombonera by Steven Newton (CC BY 2.0), UEFA Champions League by gowestphoto (CC BY 2.0), UEFA Women’s Champions League by Steffen Prößdorf (CC BY-SA 4.0), and Premier League Emirates Stadium by wonker (CC BY 2.0).'
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
