'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  FileSpreadsheet,
  FolderKanban,
  Play,
  Printer,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { Locale, localizePathname } from '../../i18n/types';

interface HeroScenario {
  id: string;
  code: string;
  tabLabel: string;
  photoSrc: string;
  photoAlt: string;
  photoCredit: string;
  photoPositionClass: string;
  queryBadge: string;
  roleTitle: string;
  profileMeta: string;
  biometrics: Array<{ label: string; value: string }>;
  videoLabel: string;
  statusLabel: string;
  matchCountLabel: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface B2bVisualStats {
  playersCount: number;
  womenPlayersCount: number;
  staffCount: number;
  clubsCount: number;
  activeJobsCount: number;
}

export function B2bHeroScoutingSimulator({
  locale,
  stats,
}: {
  locale: Locale;
  stats: B2bVisualStats;
}) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const scenarios: HeroScenario[] = [
    {
      id: 'arquero-ue',
      code: '01',
      tabLabel: tx('Arquero · >=186 cm', 'GK · >=186 cm · EU'),
      photoSrc: '/images/b2b/argentina-monumental-partido.jpg',
      photoAlt: tx(
        'Partido nocturno en el Estadio Monumental de Buenos Aires con arquero en acción sobre el césped',
        'Night match at Estadio Monumental in Buenos Aires with goalkeeper diving on the pitch'
      ),
      photoCredit: tx(
        'Estadio Monumental, Buenos Aires · Foto: J. Baikovicius (CC BY-SA 2.0)',
        'Estadio Monumental, Buenos Aires · Photo: J. Baikovicius (CC BY-SA 2.0)'
      ),
      photoPositionClass: 'object-[50%_72%]',
      queryBadge: tx('FILTRO ACTIVO · ARQUEROS LIBRES', 'ACTIVE FILTER · FREE-AGENT GKs'),
      roleTitle: tx('Arquero Proyección · Pase en mano', 'Goalkeeper · Free Agent'),
      profileMeta: tx('22 años · Buenos Aires / Pasaporte Comunitario UE', '22 yrs · Buenos Aires / EU Passport'),
      biometrics: [
        { label: tx('Altura', 'Height'), value: '189 cm' },
        { label: tx('Perfil', 'Foot'), value: tx('Zurdo', 'Left') },
        { label: tx('Estado', 'Status'), value: tx('Libre', 'Free') },
      ],
      videoLabel: tx(' Reel oficial · 04:18 HD', ' Official reel · 04:18 HD'),
      statusLabel: tx('Listo para citar', 'Trial-ready'),
      matchCountLabel: tx(
        `${Math.max(stats.playersCount, 1)} fichas masculinas activas`,
        `${Math.max(stats.playersCount, 1)} active men profiles`
      ),
      ctaLabel: tx('Explorar arqueros libres', 'Browse free-agent GKs'),
      ctaHref: lp('/jugadores/arqueros'),
    },
    {
      id: 'futbol-femenino',
      code: '02',
      tabLabel: tx('Fútbol Femenino', 'Women’s Football'),
      photoSrc: '/images/b2b/europa-femenino-champions.jpg',
      photoAlt: tx(
        'Jugadoras profesionales celebrando en la final de la UEFA Women Champions League',
        'Professional women footballers celebrating in the UEFA Women Champions League final'
      ),
      photoCredit: tx(
        'UEFA Women’s Champions League · Foto: S. Prößdorf (CC BY-SA 4.0)',
        'UEFA Women’s Champions League · Photo: S. Prößdorf (CC BY-SA 4.0)'
      ),
      photoPositionClass: 'object-[50%_20%]',
      queryBadge: tx('RAMA FEMENINA · DELANTERAS Y VOLANTES', 'WOMEN’S FOOTBALL · FORWARDS & MIDFIELDERS'),
      roleTitle: tx('Extremo / Delantera · Primera División', 'Winger / Striker · First Division'),
      profileMeta: tx('21 años · Disponibilidad nacional e internacional', '21 yrs · Domestic & international relocation'),
      biometrics: [
        { label: tx('Puesto', 'Role'), value: 'EXT / 9' },
        { label: tx('Perfil', 'Foot'), value: tx('Diestra', 'Right') },
        { label: tx('Pase', 'Registration'), value: tx('Libre', 'Free') },
      ],
      videoLabel: tx(' Compacto de goles · 03:42 HD', ' Goal highlights · 03:42 HD'),
      statusLabel: tx('Ficha verificada', 'Verified profile'),
      matchCountLabel: tx(
        `${Math.max(stats.womenPlayersCount, 1)} jugadoras en padrón exclusivo`,
        `${Math.max(stats.womenPlayersCount, 1)} players in dedicated women directory`
      ),
      ctaLabel: tx('Abrir padrón Femenino', 'Open Women directory'),
      ctaHref: lp('/jugadoras'),
    },
    {
      id: 'cuerpo-tecnico',
      code: '03',
      tabLabel: tx('Staff & Scouting', 'Coaching & Scouting'),
      photoSrc: '/images/b2b/europa-premier-banco-dt.jpg',
      photoAlt: tx(
        'Partido oficial de Premier League en el Emirates Stadium de Londres con vista táctica del campo',
        'Premier League match at Emirates Stadium in London with tactical pitch view'
      ),
      photoCredit: tx(
        'Premier League, Emirates Stadium · Foto: wonker (CC BY 2.0)',
        'Premier League, Emirates Stadium · Photo: wonker (CC BY 2.0)'
      ),
      photoPositionClass: 'object-[50%_58%]',
      queryBadge: tx('STAFF PROFESIONAL · 5 DEPARTAMENTOS', 'PRO STAFF · 5 DEPARTMENTS'),
      roleTitle: tx('Analista de Video & Scouting / PF', 'Video Analyst & Scout / Fitness Coach'),
      profileMeta: tx('Licencia habilitante · Wyscout, Hudl Sportscode & GPS', 'Licensed · Wyscout, Hudl Sportscode & GPS'),
      biometrics: [
        { label: tx('Área', 'Dept'), value: 'Scouting' },
        { label: tx('Modalidad', 'Mode'), value: tx('Presencial/Remoto', 'On-site/Remote') },
        { label: 'CV', value: 'PDF + Video' },
      ],
      videoLabel: tx(' Portfolio táctico verificado', ' Verified tactical portfolio'),
      statusLabel: tx('Incorporación inmediata', 'Immediate start'),
      matchCountLabel: tx(
        `${Math.max(stats.staffCount, 1)} profesionales de staff activos`,
        `${Math.max(stats.staffCount, 1)} active staff professionals`
      ),
      ctaLabel: tx('Explorar cuerpo técnico', 'Explore coaching staff'),
      ctaHref: lp('/profesionales'),
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = scenarios[activeIndex];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next = activeIndex;
    if (e.key === 'ArrowRight') next = (activeIndex + 1) % scenarios.length;
    else if (e.key === 'ArrowLeft') next = (activeIndex - 1 + scenarios.length) % scenarios.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = scenarios.length - 1;
    else return;

    e.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      className="border border-white/[0.14] bg-[#0B0F0D] overflow-hidden"
      data-testid="b2b-hero-simulator"
    >
      {/* Barra superior estilo SYBIOSME con índice • 01/03 */}
      <div className="px-4 py-3 border-b border-white/[0.1] bg-[#0E1412] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] truncate">
            {tx('Simulador de Captación en Vivo', 'Live Scouting Simulator')}
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#8A948E] tabular-nums shrink-0">
          • 0{activeIndex + 1}/0{scenarios.length}
        </span>
      </div>

      {/* Selector de escenario accesible (1 sola fila deslizable en pantallas angostas) */}
      <div
        role="tablist"
        aria-label={tx('Escenarios de búsqueda para clubes', 'Club scouting scenarios')}
        onKeyDown={handleKeyDown}
        className="flex overflow-x-auto no-scrollbar jl-scroll-strip border-b border-white/[0.1] bg-[#090C0B]"
      >
        {scenarios.map((sc, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={sc.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`hero-sc-tab-${sc.id}`}
              aria-selected={isSelected}
              aria-controls={`hero-sc-panel-${sc.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 sm:flex-1 px-3 py-3 text-left sm:justify-center text-[11px] font-mono transition-colors border-b-2 whitespace-nowrap flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22C55E] -outline-offset-2 ${
                isSelected
                  ? 'border-[#22C55E] bg-[#121916] text-[#ECEAE4] font-semibold'
                  : 'border-transparent text-[#8A948E] hover:text-[#ECEAE4] hover:bg-white/[0.03]'
              }`}
            >
              <span className={isSelected ? 'text-[#22C55E]' : 'text-[#6D7671]'}>{sc.code}</span>
              <span>{sc.tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Panel activo con fotografía real + tarjeta superpuesta de ficha técnica */}
      {scenarios.map((sc, idx) => {
        const isSelected = idx === activeIndex;
        return (
          <div
            key={sc.id}
            role="tabpanel"
            id={`hero-sc-panel-${sc.id}`}
            aria-labelledby={`hero-sc-tab-${sc.id}`}
            hidden={!isSelected}
          >
            <div className="relative">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#070908]">
                <img
                  src={sc.photoSrc}
                  alt={sc.photoAlt}
                  width={1280}
                  height={800}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`w-full h-full object-cover ${sc.photoPositionClass} transition-transform duration-700`}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0A0D0C] via-[#0A0D0C]/45 to-transparent"
                  aria-hidden="true"
                />

                <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 bg-[#0A0D0C]/85 backdrop-blur-sm border border-white/[0.16] text-[10px] font-mono uppercase tracking-wider text-[#22C55E]">
                    {sc.queryBadge}
                  </span>
                  <span className="px-2.5 py-1 bg-[#0A0D0C]/85 backdrop-blur-sm border border-white/[0.14] text-[10px] font-mono text-[#ECEAE4] inline-flex items-center gap-1.5">
                    <Play className="w-3 h-3 text-[#22C55E] fill-[#22C55E]" />
                    <span>{sc.videoLabel}</span>
                  </span>
                </div>

                <span className="absolute bottom-2 right-3 text-[10px] font-mono text-white/60">
                  {sc.photoCredit}
                </span>
              </div>

              {/* Ficha de coincidencia táctica */}
              <div className="p-4 sm:p-5 jl-dot-grid-panel border-t border-white/[0.12] space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="jl-display text-base sm:text-lg font-bold text-[#ECEAE4]">
                        {sc.roleTitle}
                      </h3>
                      <span className="px-2 py-0.5 bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] text-[10px] font-mono uppercase">
                        {sc.statusLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#A0A8A3] mt-1">{sc.profileMeta}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {sc.biometrics.map((bio) => (
                    <div
                      key={bio.label}
                      className="px-3 py-2 bg-[#0A0D0C]/90 border border-white/[0.09]"
                    >
                      <span className="block text-[10px] font-mono uppercase text-[#8A948E]">
                        {bio.label}
                      </span>
                      <span className="block text-xs sm:text-sm font-bold text-[#ECEAE4] tabular-nums mt-0.5 truncate">
                        {bio.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-[#A0A8A3] tabular-nums">
                    {sc.matchCountLabel}
                  </span>
                  <Link
                    href={sc.ctaHref}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#0A0D0C] bg-[#ECEAE4] hover:bg-[#22C55E] px-3.5 py-2 transition-colors"
                  >
                    <span>{sc.ctaLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface TimelineStage {
  id: string;
  stepNum: string;
  tabTitle: string;
  headlinePrimary: string;
  headlineMuted: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
}

export function B2bInteractiveTimeline({ locale }: { locale: Locale }) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const stages: TimelineStage[] = [
    {
      id: 'publicar-1-paso',
      stepNum: '01',
      tabTitle: tx('Publicar en 1 paso', 'Post in 1 step'),
      headlinePrimary: tx('Publicá tu convocatoria en menos de 2 minutos.', 'Publish your trial or vacancy in under 2 minutes.'),
      headlineMuted: tx('Sin formularios eternos ni trabas previas.', 'Zero multi-page walls or setup friction.'),
      description: tx(
        'Cargá el nombre de tu club o agencia, país/ciudad y los requisitos del puesto en una sola pantalla. Tu oferta queda activa y visible en Google for Jobs de inmediato.',
        'Enter your club or agency name, city/country, and positional criteria on a single screen. Your search goes live immediately and indexes on Google for Jobs.'
      ),
      bullets: [
        tx('Alta institucional y primera búsqueda unificadas en un solo envío', 'Institutional setup and first vacancy unified in one submission'),
        tx('Separación automática por Fútbol Masculino, Femenino o Bolsa de Staff', 'Dedicated routing for Men’s Football, Women’s Football, or Coaching Staff'),
        tx('100% gratuito, sin comisiones por fichaje ni tarjetas de crédito', '100% free with zero signing commissions or credit cards required'),
      ],
      ctaLabel: tx('Ir a publicar búsqueda', 'Post a search now'),
      ctaHref: lp('/empleos/nueva'),
    },
    {
      id: 'filtrar-biometria',
      stepNum: '02',
      tabTitle: tx('Filtrar biometría y video', 'Filter biometrics & video'),
      headlinePrimary: tx('Cruzá altura, pierna hábil, edad y pasaporte UE.', 'Cross-filter height, preferred foot, age & EU passport.'),
      headlineMuted: tx('Solo fichas estandarizadas con video.', 'Standardized player dossiers with real match video.'),
      description: tx(
        'Reemplazá cientos de mensajes sueltos en redes sociales por un buscador técnico diseñado con criterios reales de secretaría deportiva.',
        'Replace hundreds of unstructured social DMs with a technical search engine built around real sporting-director parameters.'
      ),
      bullets: [
        tx('Filtros exactos por posición principal, secundaria y perfil hábil', 'Exact filters for primary position, secondary role, and preferred foot'),
        tx('Estatura mínima en cm, rango Sub-18 / Sub-20 / Sub-23 y pasaporte comunitario', 'Minimum height in cm, U-18 / U-20 / U-23 brackets, and EU passport filter'),
        tx('Videos embebidos listos para evaluar sin salir del listado', 'Embedded highlight reels ready to review without leaving the directory'),
      ],
      ctaLabel: tx('Abrir buscador de jugadores', 'Open player explorer'),
      ctaHref: lp('/jugadores'),
    },
    {
      id: 'clasificar-ats',
      stepNum: '03',
      tabTitle: tx('Embudo ATS y Planilla', 'ATS Pipeline & Pitch Sheet'),
      headlinePrimary: tx('Ordená cada postulante en tu propio embudo ATS.', 'Manage every applicant in your sporting ATS.'),
      headlineMuted: tx('De Recibido a Citado a prueba en 1 clic.', 'From Received to Trial Invited in one click.'),
      description: tx(
        'Cada futbolista o profesional se postula con su ficha completa. Tu cuerpo técnico evalúa, filtra e imprime la planilla de citados para el día de prueba en cancha.',
        'Every player or staff member applies with a standardized profile. Your staff reviews, advances stages, and prints the pitch-day attendance sheet.'
      ),
      bullets: [
        tx('Estados claros: Recibidos, En revisión, Preseleccionados y Citados', 'Clear stages: Received, Under Review, Shortlisted, and Trial Invited'),
        tx('Exportación directa a Excel/CSV y Planilla de Cancha para evaluadores', 'One-click CSV/Excel export and printable Pitch Evaluation Sheet'),
        tx('Invitación directa desde cualquier perfil público del padrón', 'Direct 1-click trial invitation from any public player profile'),
      ],
      ctaLabel: tx('Crear cuenta de Club / Scout', 'Create Club / Scout account'),
      ctaHref: lp('/registro?role=scout'),
    },
    {
      id: 'carpeta-shortlist',
      stepNum: '04',
      tabTitle: tx('Carpeta PDF para el DT', 'PDF Shortlist for Coach'),
      headlinePrimary: tx('Armá ternas comparativas y compartilas por WhatsApp.', 'Build comparative shortlists and share via WhatsApp.'),
      headlineMuted: tx('Dossier limpio imprimible para Comisión Directiva.', 'Clean printable dossier for your Head Coach or Board.'),
      description: tx(
        'Marcá "+ Carpeta" en 3, 5 o 10 futbolistas mientras explorás el padrón y generá un enlace privado o PDF A4 con membrete listo para presentar.',
        'Click "+ Shortlist" on 3, 5, or 10 profiles while browsing and generate a private link or A4 PDF dossier ready for boardroom review.'
      ),
      bullets: [
        tx('Tabla comparativa automática con edad, puesto, altura, pie y club actual', 'Automatic comparison table with age, position, height, foot, and status'),
        tx('Acceso directo a los videos y ficha técnica de cada preseleccionado', 'Direct links to video highlights and full technical profiles'),
        tx('Diseño editorial limpio en papel blanco optimizado para imprimir en PDF', 'Clean white-paper layout engineered for A4 PDF printing'),
      ],
      ctaLabel: tx('Probar armado de Carpeta', 'Try building a Shortlist'),
      ctaHref: lp('/jugadores'),
    },
  ];

  const [activeStage, setActiveStage] = useState(0);
  const stageRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next = activeStage;
    if (e.key === 'ArrowRight') next = (activeStage + 1) % stages.length;
    else if (e.key === 'ArrowLeft') next = (activeStage - 1 + stages.length) % stages.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = stages.length - 1;
    else return;

    e.preventDefault();
    setActiveStage(next);
    stageRefs.current[next]?.focus();
  };

  return (
    <div className="border border-white/[0.12] bg-[#0B0F0D]" data-testid="b2b-workflow-timeline">
      {/* Tablist horizontal de 4 pasos estilo Goalkeeper + numeración SYBIOSME */}
      <div
        role="tablist"
        aria-label={tx('Flujo de trabajo de secretaría técnica', 'Sporting director workflow stages')}
        onKeyDown={handleStageKeyDown}
        className="flex overflow-x-auto no-scrollbar jl-scroll-strip border-b border-white/[0.12] bg-[#090C0B]"
      >
        {stages.map((st, idx) => {
          const isSelected = idx === activeStage;
          return (
            <button
              key={st.id}
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`b2b-stage-tab-${st.id}`}
              aria-selected={isSelected}
              aria-controls={`b2b-stage-panel-${st.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveStage(idx)}
              className={`shrink-0 sm:flex-1 min-w-[11.5rem] px-4 sm:px-5 py-4 text-left border-b-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22C55E] -outline-offset-2 ${
                isSelected
                  ? 'border-[#22C55E] bg-[#121916] text-[#ECEAE4]'
                  : 'border-transparent text-[#8A948E] hover:text-[#ECEAE4] hover:bg-white/[0.03]'
              }`}
            >
              <span
                className={`block text-[11px] font-mono uppercase tracking-wider tabular-nums ${
                  isSelected ? 'text-[#22C55E]' : 'text-[#6D7671]'
                }`}
              >
                • {st.stepNum}/04
              </span>
              <span className="block text-xs sm:text-sm font-bold mt-1 whitespace-nowrap">
                {st.tabTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Contenido de cada etapa */}
      {stages.map((st, idx) => {
        const isSelected = idx === activeStage;
        return (
          <div
            key={st.id}
            role="tabpanel"
            id={`b2b-stage-panel-${st.id}`}
            aria-labelledby={`b2b-stage-tab-${st.id}`}
            hidden={!isSelected}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Narrativa izquierda */}
              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 space-y-5 border-b lg:border-b-0 lg:border-r border-white/[0.1]">
                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#22C55E]">
                  <span>• {st.stepNum}/04</span>
                  <span>—</span>
                  <span>{st.tabTitle}</span>
                </span>

                <h3 className="jl-display text-2xl sm:text-3xl font-bold leading-[1.08] tracking-[-0.03em]">
                  <span className="text-[#ECEAE4]">{st.headlinePrimary} </span>
                  <span className="text-[#7E8883]">{st.headlineMuted}</span>
                </h3>

                <p className="text-sm text-[#A0A8A3] leading-relaxed">{st.description}</p>

                <ul className="space-y-2.5 pt-1">
                  {st.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#ECEAE4]">
                      <span className="w-4 h-4 mt-0.5 bg-[#22C55E]/15 border border-[#22C55E]/40 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-[#22C55E]" />
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3">
                  <Link
                    href={st.ctaHref}
                    className="inline-flex items-center gap-3 pl-5 pr-2.5 py-2.5 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs sm:text-sm transition-colors"
                  >
                    <span>{st.ctaLabel}</span>
                    <span className="w-7 h-7 rounded-full bg-[#0A0D0C] text-[#ECEAE4] inline-flex items-center justify-center">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Previsualización viva de producto a la derecha sobre textura dot-matrix */}
              <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 jl-dot-grid-panel flex items-center">
                {idx === 0 && (
                  <div className="w-full bg-[#0A0D0C] border border-white/[0.14] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between border-b border-white/[0.1] pb-2.5">
                      <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                        /empleos/nueva · {tx('ENVÍO ÚNICO', '1-STEP PUBLISH')}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-[#22C55E]/15 text-[#22C55E]">
                        {tx('GRATIS', 'FREE')}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-2.5 bg-[#111714] border border-white/[0.1]">
                        <span className="block text-[10px] font-mono text-[#8A948E]">
                          {tx('INSTITUCIÓN', 'CLUB / AGENCY')}
                        </span>
                        <span className="block text-xs font-semibold text-[#ECEAE4] mt-0.5">
                          CA Huracán · Captación
                        </span>
                      </div>
                      <div className="p-2.5 bg-[#111714] border border-white/[0.1]">
                        <span className="block text-[10px] font-mono text-[#8A948E]">
                          {tx('RAMA & TIPO', 'BRANCH & TYPE')}
                        </span>
                        <span className="block text-xs font-semibold text-[#22C55E] mt-0.5">
                          {tx('Oferta de Club · Reserva', 'Club Vacancy · U-23')}
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 bg-[#111714] border border-white/[0.1]">
                      <span className="block text-[10px] font-mono text-[#8A948E]">
                        {tx('PUESTO BUSCADO', 'TARGET POSITION')}
                      </span>
                      <span className="block text-xs font-semibold text-[#ECEAE4] mt-0.5">
                        {tx(
                          'Marcador Central Zurdo (Cat. 2004–2007) · Con video',
                          'Left-footed Center-Back (Born 2004–2007) · With video'
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono text-[#8A948E] inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>Google for Jobs JSON-LD</span>
                      </span>
                      <span className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] text-[11px] font-bold">
                        {tx('Publicar ahora →', 'Publish now →')}
                      </span>
                    </div>
                  </div>
                )}

                {idx === 1 && (
                  <div className="w-full bg-[#0A0D0C] border border-white/[0.14] p-4 sm:p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.1] pb-2.5">
                      <span className="text-[11px] font-mono uppercase text-[#ECEAE4] inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>{tx('FILTROS BIOMÉTRICOS', 'BIOMETRIC FILTERS')}</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 bg-[#16201B] border border-[#22C55E]/35 text-[10px] font-mono text-[#22C55E]">
                          &gt;= 184 cm
                        </span>
                        <span className="px-2 py-0.5 bg-[#16201B] border border-[#22C55E]/35 text-[10px] font-mono text-[#22C55E]">
                          {tx('Zurdo', 'Left foot')}
                        </span>
                        <span className="px-2 py-0.5 bg-[#16201B] border border-[#22C55E]/35 text-[10px] font-mono text-[#22C55E]">
                          {tx('Pasaporte UE', 'EU Passport')}
                        </span>
                      </div>
                    </div>
                    {[
                      {
                        pos: 'DFC',
                        name: tx('Central Zurdo · Sub-23', 'Left CB · U-23'),
                        meta: '187 cm · 81 kg · Argentina / Italia',
                      },
                      {
                        pos: 'LAT',
                        name: tx('Lateral Izquierdo · Libre', 'Left Full-Back · Free'),
                        meta: '184 cm · 77 kg · Uruguay / España',
                      },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="p-3 bg-[#111714] border border-white/[0.09] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 bg-[#17231D] border border-[#22C55E]/35 text-[#22C55E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {row.pos}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-xs font-bold text-[#ECEAE4] truncate">
                              {row.name}
                            </span>
                            <span className="block text-[11px] font-mono text-[#8A948E] tabular-nums truncate">
                              {row.meta}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-1 bg-[#0A0D0C] border border-white/[0.14] text-[10px] font-mono text-[#22C55E] shrink-0">
                          ▶ Video
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {idx === 2 && (
                  <div className="w-full bg-[#0A0D0C] border border-white/[0.14] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between border-b border-white/[0.1] pb-2.5">
                      <span className="text-[11px] font-mono uppercase text-[#22C55E]">
                        ATS · /club/candidatos
                      </span>
                      <span className="text-[10px] font-mono text-[#ECEAE4] inline-flex items-center gap-1">
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>{tx('Exportar Planilla', 'Export Sheet')}</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: tx('Recibidos', 'Received'), count: '28', active: false },
                        { label: tx('En revisión', 'Reviewing'), count: '11', active: false },
                        { label: tx('Preselección', 'Shortlist'), count: '5', active: true },
                        { label: tx('Citados', 'Invited'), count: '3', active: true },
                      ].map((col) => (
                        <div
                          key={col.label}
                          className={`p-2.5 border ${
                            col.active
                              ? 'bg-[#132019] border-[#22C55E]/45'
                              : 'bg-[#111714] border-white/[0.09]'
                          }`}
                        >
                          <span className="block text-[10px] font-mono uppercase text-[#8A948E] truncate">
                            {col.label}
                          </span>
                          <span className="jl-display text-xl font-bold text-[#ECEAE4] tabular-nums mt-1 block">
                            {col.count}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="p-2.5 bg-[#111714] border border-white/[0.09] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#ECEAE4] font-medium truncate">
                        {tx('Planilla de Cancha lista para imprimir (A4)', 'Printable A4 Pitch Evaluation Sheet ready')}
                      </span>
                      <Printer className="w-4 h-4 text-[#22C55E] shrink-0" />
                    </div>
                  </div>
                )}

                {idx === 3 && (
                  <div className="w-full bg-[#F8F8F6] text-[#111614] border border-black/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FolderKanban className="w-4 h-4 text-[#16A34A] shrink-0" />
                        <span className="text-[11px] font-mono uppercase font-bold tracking-wider truncate">
                          {tx('DOSSIER TÁCTICO · TERNA ARQUEROS', 'SCOUTING DOSSIER · GK SHORTLIST')}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-[#111614] text-[#ECEAE4] shrink-0">
                        PDF / LINK
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {[
                        { n: '01', role: 'POR · 190 cm · Sub-23', note: tx('Libre · Video HD', 'Free · HD Reel') },
                        { n: '02', role: 'POR · 188 cm · UE', note: tx('Libre · Pasaporte IT', 'Free · EU Pass') },
                        { n: '03', role: 'POR · 186 cm · Sub-20', note: tx('Proyección AFA', 'Youth Prospect') },
                      ].map((item) => (
                        <div
                          key={item.n}
                          className="px-2.5 py-2 bg-white border border-black/10 flex items-center justify-between gap-2"
                        >
                          <span className="font-mono font-bold text-[#111614] truncate">
                            {item.n} · {item.role}
                          </span>
                          <span className="font-mono text-[11px] text-[#16A34A] font-semibold shrink-0">
                            {item.note}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-[#3A433E]">
                      <span>jugadorlibre.com/shortlist/...</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#111614]">
                        <Share2 className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>WhatsApp / PDF</span>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
