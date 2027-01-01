import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { BreadcrumbTrail } from '../../components/seo/BreadcrumbTrail';
import { SmoothScrollProvider } from '../../components/landing/SmoothScrollProvider';
import {
  B2bDocumentaryGallery,
  B2bFaqAndMonumentalClosing,
  B2bManifestoAndWindow,
  B2bMonumentalScrollytelling,
  B2bToolsInteractiveStory,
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
    {
      q: tx(
        '¿Cómo se verifica el sello oficial de mi institución?',
        'How does my club or agency earn the verified institution seal?'
      ),
      a: tx(
        'Podés publicar tu primera búsqueda al instante en /empleos/nueva y nuestro equipo valida manualmente la afiliación deportiva y el responsable de captación para otorgar el sello oficial en /clubes.',
        'You can post your first search immediately on /empleos/nueva while our team manually audits your league affiliation and sporting coordinator to grant the official seal on /clubes.'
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

  const standards = [
    {
      id: 'intake',
      title: tx('Recepción de perfiles', 'Candidate intake'),
      before: tx(
        'Cientos de mensajes desordenados por Instagram o WhatsApp sin estatura, edad ni puesto claro.',
        'Hundreds of unstructured Instagram or WhatsApp messages missing height, age, or position.'
      ),
      now: tx(
        'Postulaciones estandarizadas con biometría verificable, situación del pase y video embebido.',
        'Standardized applications complete with biometrics, contract status, and embedded video.'
      ),
    },
    {
      id: 'filtering',
      title: tx('Preselección previa a cancha', 'Pre-trial shortlisting'),
      before: tx(
        'Pruebas masivas a ciegas donde el cuerpo técnico recién conoce al jugador el día de la práctica.',
        'Blind mass trials where coaches see a player’s profile for the first time on pitch day.'
      ),
      now: tx(
        'Filtros previos por pierna hábil, altura mínima y pasaporte UE más Planilla de Cancha A4.',
        'Precision pre-filtering by preferred foot, minimum height, and EU passport plus an A4 Pitch Sheet.'
      ),
    },
    {
      id: 'boardroom',
      title: tx('Presentación al DT y Directiva', 'Coach & boardroom review'),
      before: tx(
        'Capturas de pantalla sueltas y links dispersos difíciles de comparar entre tres candidatos.',
        'Scattered screenshots and loose links that make comparing three candidates slow and messy.'
      ),
      now: tx(
        'Carpetas comparativas compartibles por enlace o PDF A4 con un clic desde el padrón.',
        'One-click shareable shortlist links and clean A4 PDF dossiers built straight from the directory.'
      ),
    },
    {
      id: 'cost',
      title: tx('Costo para la institución', 'Institutional cost'),
      before: tx(
        'Software cerrado en dólares o intermediarios que restringen el acceso a clubes formativos.',
        'Expensive closed software subscriptions or middlemen blocking regional and youth clubs.'
      ),
      now: tx(
        'Acceso 100% abierto y gratuito para clubes profesionales, ligas del interior, academias y agencias.',
        '100% open and free access for professional clubs, regional leagues, academies, and agencies.'
      ),
    },
  ];

  const quickPositionLinks = [
    { href: lp('/jugadores/arqueros'), es: 'Arqueros libres', en: 'Free-agent Goalkeepers' },
    { href: lp('/jugadores/defensores'), es: 'Defensores centrales', en: 'Center-Backs' },
    { href: lp('/jugadores/laterales'), es: 'Laterales', en: 'Full-Backs' },
    { href: lp('/jugadores/volantes'), es: 'Mediocampistas', en: 'Midfielders' },
    { href: lp('/jugadores/delanteros'), es: 'Delanteros', en: 'Strikers & Forwards' },
    { href: lp('/jugadores/sub-20'), es: 'Proyección Sub-20', en: 'U-20 Prospects' },
    { href: lp('/jugadores/sub-18'), es: 'Juveniles Sub-18', en: 'U-18 Youth' },
    { href: lp('/jugadores/pasaporte-ue'), es: 'Con Pasaporte UE', en: 'EU Passport Holders' },
    { href: lp('/jugadoras'), es: 'Padrón Fútbol Femenino', en: 'Women’s Football Directory' },
    { href: lp('/profesionales'), es: 'Cuerpo Técnico y Staff', en: 'Coaching & Medical Staff' },
    { href: lp('/clubes'), es: 'Directorio de Clubes', en: 'Verified Clubs Directory' },
    { href: lp('/empleos/nueva'), es: 'Publicar búsqueda en 1 paso', en: 'Post Vacancy in 1 Step' },
  ];

  return (
    <SmoothScrollProvider>
      <div className="jl-editorial flex-1 flex flex-col w-full bg-[#0A0D0C] text-[#F3F0E8] selection:bg-[#22C55E] selection:text-[#0A0D0C]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />

        {/* Breadcrumb accesible + Schema.org BreadcrumbList sin interrumpir el escenario sticky */}
        <BreadcrumbTrail
          visuallyHidden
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

        {/* CAPÍTULO I: Escena Sticky 280svh — Estadio Monumental en paneo continuo (tribuna → área → césped) */}
        <B2bMonumentalScrollytelling locale={locale} ctaTestId="cta-b2b-register-club" />

        {/* CAPÍTULO II: Manifiesto en Papel Cal (#F4F2EC) con Ink-Fill, métricas reales y Opening Window de La Bombonera */}
        <B2bManifestoAndWindow locale={locale} stats={stats} />

        {/* CAPÍTULO III: Galería Documental Asimétrica con revelaciones vinculadas al scroll (Champions, Femenino y Premier) */}
        <B2bDocumentaryGallery locale={locale} />

        {/* CAPÍTULO IV: Escena Interactiva 5/7 en Noche Profunda (1-Paso, ATS, Carpetas PDF y Directorio /clubes) */}
        <B2bToolsInteractiveStory locale={locale} stats={stats} />

        {/* CAPÍTULO V: Filas Editoriales Comparativas + Índice Directo de Puestos en Alabastro (#F4F2EC) */}
        <section
          data-nav-theme="light"
          aria-labelledby="b2b-standard-heading"
          className="w-full bg-[#F4F2EC] text-[#111614] py-28 sm:py-40"
        >
          <div className="jl-wrap">
            <div className="max-w-3xl mb-16 sm:mb-24" data-reveal>
              <h2
                id="b2b-standard-heading"
                className="jl-display text-[clamp(2.1rem,3.8vw,3.5rem)] font-bold text-[#111614]"
              >
                {tx(
                  'Por qué ordena el trabajo de tu secretaría técnica.',
                  'Why it transforms your sporting department workflow.'
                )}
              </h2>
            </div>

            <div className="space-y-3" data-reveal>
              {standards.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#EAE7DF] hover:bg-[#E1DDD2] transition-colors duration-200 p-6 sm:p-8 jl-grid items-baseline gap-y-4"
                >
                  <div className="col-span-12 lg:col-span-4">
                    <h3 className="jl-display uppercase text-[clamp(1.45rem,2.2vw,1.95rem)] font-bold text-[#111614]">
                      {item.title}
                    </h3>
                  </div>

                  <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                    <span className="block text-[13px] font-medium text-[#525C56] mb-1">
                      {tx('Captación informal', 'Informal social scouting')}
                    </span>
                    <p className="text-[15px] leading-relaxed text-[#3A433E]">{item.before}</p>
                  </div>

                  <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                    <span className="block text-[13px] font-semibold text-[#16A34A] mb-1">
                      {tx('En Jugador Libre', 'On Jugador Libre')}
                    </span>
                    <p className="text-[15px] leading-relaxed text-[#111614] font-medium">
                      {item.now}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Índice Táctico Directo por Puesto y Rama */}
            <div className="mt-28 sm:mt-36 jl-grid items-start gap-y-8" data-reveal>
              <div className="col-span-12 lg:col-span-4">
                <h3 className="jl-display uppercase text-[clamp(2rem,3.4vw,3rem)] font-bold text-[#111614]">
                  <span className="block">
                    {tx('Búsqueda directa', 'Direct scouting')}
                  </span>
                  <span className="block">
                    {tx('por puesto.', 'by position.')}
                  </span>
                </h3>
                <p className="mt-3 text-[15px] text-[#3A433E] max-w-[34ch] leading-relaxed">
                  {tx(
                    'Entrá sin registro previo a cada padrón filtrado para evaluar fichas y armar carpetas.',
                    'Jump straight into pre-filtered positional hubs to review profiles and build shortlists.'
                  )}
                </p>
              </div>

              <ul className="col-span-12 lg:col-start-6 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 list-none p-0 m-0">
                {quickPositionLinks.map((pos) => (
                  <li key={pos.href}>
                    <Link
                      href={pos.href}
                      className="jl-text-link text-base sm:text-[17px] text-[#111614]"
                    >
                      {isEn ? pos.en : pos.es}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CAPÍTULO VI: Acordeón Fluido + Wordmark Monumental Auto-Ajustado */}
        <B2bFaqAndMonumentalClosing locale={locale} faqs={faqs} />
      </div>
    </SmoothScrollProvider>
  );
}
