'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { EditorialPhotoSlot } from '../landing/EditorialPitchGallery';
import { Locale, localizePathname } from '../../i18n/types';

export interface B2bVisualStats {
  playersCount: number;
  womenPlayersCount: number;
  staffCount: number;
  clubsCount: number;
  activeJobsCount: number;
}

/**
 * Curva normalizada (0..1) en 3 actos para el paneo vertical del Estadio Monumental:
 * 1) Tribunas colmadas y clima de cancha arriba (0.00 - 0.32)
 * 2) Bandeja baja e ingreso al área grande (0.32 - 0.68)
 * 3) Césped, remate y volada del arquero abajo (0.68 - 1.00)
 */
function normalizedMonumentalCurve(p: number): number {
  const smoothstep = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  if (p <= 0.22) {
    return (p / 0.22) * 0.14;
  }
  if (p <= 0.46) {
    return 0.14 + smoothstep(0.22, 0.46, p) * 0.36;
  }
  if (p <= 0.66) {
    return 0.5 + ((p - 0.46) / 0.2) * 0.14;
  }
  if (p <= 0.9) {
    return 0.64 + smoothstep(0.66, 0.9, p) * 0.32;
  }
  return 0.96 + ((p - 0.9) / 0.1) * 0.04;
}

/* ============================================================================
   CAPÍTULO I: ESCENA STICKY 275SVH — ESTADIO MONUMENTAL EN PANEO CONTINUO
   ============================================================================ */
export function B2bMonumentalScrollytelling({
  locale,
  ctaTestId = 'cta-b2b-register-club',
}: {
  locale: Locale;
  ctaTestId?: string;
}) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const sectionRef = useRef<HTMLElement>(null);
  const photoTrackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const mobileProgressFillRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState<number>(0);

  const beats = [
    {
      id: 'vision',
      label: tx('La mirada', 'The scouting eye'),
      title: tx(
        'El refuerzo que buscás ya está filmado.',
        'The signing your squad needs is already on film.'
      ),
      body: tx(
        'En cada liga y división formativa hay futbolistas con pase libre listos para rendir. Revisá estatura, pierna hábil y videos reales sin intermediarios.',
        'Across every league and youth academy, free-agent footballers are ready to perform. Review height, preferred foot, and match footage with zero middlemen.'
      ),
    },
    {
      id: 'one-step',
      label: tx('La convocatoria', 'The open call'),
      title: tx(
        'Publicá tu búsqueda en un solo paso.',
        'Publish your squad search in a single step.'
      ),
      body: tx(
        'Cargá los datos de tu club y el puesto a cubrir en menos de dos minutos. Recibí postulaciones estandarizadas en tu propio embudo de secretaría técnica.',
        'Enter your club details and target position in under two minutes. Receive standardized applications directly inside your sporting ATS pipeline.'
      ),
    },
    {
      id: 'shortlist',
      label: tx('La decisión', 'The final call'),
      title: tx(
        'Del padrón abierto a la prueba en cancha.',
        'From open registry to pitch-day trial.'
      ),
      body: tx(
        'Armá carpetas PDF comparativas para el director técnico o la comisión directiva y citá jugadores, jugadoras o staff directo por WhatsApp.',
        'Generate comparative PDF shortlists for your head coach or boardroom and invite players, women footballers, or staff directly via WhatsApp.'
      ),
    },
  ];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let animating = false;
    let lastBeat = 0;

    const readScrollTarget = () => {
      const section = sectionRef.current;
      if (!section) return 0;
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const renderFrame = () => {
      const track = photoTrackRef.current;
      const frame = frameRef.current;
      const fill = progressFillRef.current;
      const mobileFill = mobileProgressFillRef.current;
      if (!track || !frame) {
        animating = false;
        return;
      }

      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0005) {
        currentP += diff * 0.18;
      } else {
        currentP = targetP;
      }

      const isMobile = window.innerWidth < 640 || window.innerHeight < 520;
      const maxPanPercent = isMobile ? 39.5 : 53.5;
      const panPercent = normalizedMonumentalCurve(currentP) * maxPanPercent;
      track.style.transform = `translate3d(0, -${panPercent.toFixed(3)}%, 0)`;

      const progressScale = Math.max(0.08, currentP).toFixed(3);
      if (fill) {
        fill.style.transform = `scaleY(${progressScale})`;
      }
      if (mobileFill) {
        mobileFill.style.transform = `scaleX(${progressScale})`;
      }

      if (!isMobile) {
        const shrink = currentP > 0.9 ? (currentP - 0.9) / 0.1 : 0;
        const insetPx = (shrink * 16).toFixed(1);
        frame.style.clipPath =
          shrink > 0.005 ? `inset(${insetPx}px ${insetPx}px 0px ${insetPx}px)` : 'none';
      } else {
        frame.style.clipPath = 'none';
      }

      const nextBeat = currentP < 0.34 ? 0 : currentP < 0.7 ? 1 : 2;
      if (nextBeat !== lastBeat) {
        lastBeat = nextBeat;
        setActiveBeat(nextBeat);
      }

      if (Math.abs(targetP - currentP) > 0.0005) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        animating = false;
      }
    };

    const onScroll = () => {
      targetP = readScrollTarget();
      if (!animating) {
        animating = true;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    currentP = targetP = readScrollTarget();
    animating = true;
    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToBeat = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = section.offsetHeight - window.innerHeight;
    const targets = [0.03, 0.52, 0.95];
    window.scrollTo({
      top: top + scrollable * targets[index],
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      aria-label={tx(
        'Captación profesional para clubes y secretarías técnicas',
        'Professional scouting for football clubs and sporting directors'
      )}
      className="relative w-full h-[235svh] sm:h-[280svh] bg-[#0A0D0C] text-[#ECEAE4]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-clip">
        <div ref={frameRef} className="relative w-full h-full overflow-clip bg-[#0A0D0C]">
          {/* Ventana fotográfica con paneo vertical de tribuna a césped */}
          <div className="absolute inset-x-0 top-[52px] h-[58svh] sm:top-0 sm:h-full overflow-clip">
            <div
              ref={photoTrackRef}
              className="absolute top-0 left-0 w-full h-[165%] sm:h-[215%] will-change-transform pointer-events-none select-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/b2b/argentina-monumental-partido.jpg"
                alt={tx(
                  'Partido nocturno en el Estadio Monumental de Buenos Aires con el arquero volando sobre el césped',
                  'Night match at Estadio Monumental in Buenos Aires with goalkeeper diving across the goal'
                )}
                width={1280}
                height={864}
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.05]"
              />
            </div>

            <div
              className="absolute inset-0 pointer-events-none sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,13,12,0.34) 0%, rgba(10,13,12,0.04) 18%, rgba(10,13,12,0.16) 68%, rgba(10,13,12,1) 100%)',
              }}
            />
          </div>

          <div
            className="hidden sm:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,13,12,0.52) 0%, rgba(10,13,12,0.08) 28%, rgba(10,13,12,0.24) 58%, rgba(10,13,12,0.9) 100%)',
            }}
          />

          {/* Riel lateral derecho de progreso de cámara */}
          <aside
            aria-label={tx('Actos de captación', 'Scouting story acts')}
            className="hidden sm:flex absolute right-6 lg:right-9 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-3"
          >
            {beats.map((beat, idx) => (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToBeat(idx)}
                aria-label={tx(
                  `Ir al acto ${idx + 1}: ${beat.label}`,
                  `Jump to act ${idx + 1}: ${beat.label}`
                )}
                className={`text-xs font-medium transition-opacity cursor-pointer py-0.5 ${
                  activeBeat === idx ? 'opacity-100 text-[#ECEAE4]' : 'opacity-40 hover:opacity-80'
                }`}
                title={beat.label}
              >
                {idx + 1}
              </button>
            ))}
            <div className="w-[2px] h-20 bg-white/20 overflow-hidden mt-1">
              <div
                ref={progressFillRef}
                className="w-full h-full bg-[#22C55E] origin-top scale-y-[0.08] will-change-transform"
              />
            </div>
          </aside>

          {/* Zócalo editorial inferior sincronizado con el scroll */}
          <div className="relative z-10 h-full jl-wrap flex flex-col justify-end pb-5 sm:pb-11 pt-16">
            <div className="flex sm:hidden items-center justify-between gap-3 mb-2.5">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#22C55E]">
                0{activeBeat + 1} / 03 — {beats[activeBeat].label}
              </span>
              <div className="w-16 h-[2px] bg-white/15 overflow-hidden">
                <div
                  ref={mobileProgressFillRef}
                  className="w-full h-full bg-[#22C55E] origin-left scale-x-[0.08] will-change-transform"
                />
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 mb-4">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#22C55E]">
                0{activeBeat + 1} / 03 — {beats[activeBeat].label}
              </span>
              <span className="text-xs text-[#ECEAE4]/60">·</span>
              <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#ECEAE4]/80">
                {tx(
                  'Clubes · Secretarías Técnicas · Academias · 100% Gratis',
                  'Clubs · Sporting Directors · Academies · 100% Free'
                )}
              </span>
            </div>

            <div className="jl-grid items-end gap-y-3 sm:gap-y-6">
              <div className="col-span-12 lg:col-span-7 grid">
                {beats.map((beat, idx) => {
                  const isActive = activeBeat === idx;
                  const HeadingTag = idx === 0 ? 'h1' : 'h2';
                  return (
                    <div
                      key={beat.id}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive
                          ? 'opacity-100 translate-y-0 pointer-events-auto'
                          : idx < activeBeat
                            ? 'opacity-0 -translate-y-3 pointer-events-none'
                            : 'opacity-0 translate-y-4 pointer-events-none'
                      }`}
                    >
                      <HeadingTag className="jl-display text-[clamp(1.75rem,4vw,3.75rem)] leading-[1.04] font-bold text-[#ECEAE4] max-w-[16ch]">
                        {beat.title}
                      </HeadingTag>
                    </div>
                  );
                })}
              </div>

              <div className="col-span-12 lg:col-span-5 flex flex-col justify-end gap-3.5 sm:gap-5">
                <div className="grid">
                  {beats.map((beat, idx) => {
                    const isActive = activeBeat === idx;
                    return (
                      <p
                        key={beat.id}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 text-[13.5px] sm:text-base text-[#ECEAE4]/90 leading-snug sm:leading-relaxed max-w-[44ch] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isActive
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-2.5 pointer-events-none'
                        }`}
                      >
                        {beat.body}
                      </p>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-0.5 sm:pt-1">
                  <Link
                    href={lp('/registro?role=scout')}
                    data-testid={ctaTestId}
                    className="jl-btn jl-btn--pitch"
                  >
                    {tx('Registrar mi Club gratis', 'Register Club Free')}
                  </Link>
                  <Link href={lp('/empleos/nueva')} className="jl-text-link text-[#ECEAE4]">
                    {tx('Publicar búsqueda en 1 paso', 'Post vacancy in 1 step')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   CAPÍTULO II: MANIFIESTO EN PAPEL CAL (#F4F2EC) CON INK-FILL + OPENING WINDOW
   ============================================================================ */
export function B2bManifestoAndWindow({
  locale,
  stats,
}: {
  locale: Locale;
  stats: B2bVisualStats;
}) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const statementText = isEn
    ? 'Sporting departments lose weeks sorting through scattered videos and incomplete social messages. We bring free-agent players, women footballers, and technical staff into one open, filterable registry—100% free for verified clubs.'
    : 'Las secretarías técnicas pierden semanas revisando videos sueltos y mensajes incompletos por redes sociales. Reunimos futbolistas libres, jugadoras y cuerpo técnico en un registro único, filtrable y 100% gratuito para clubes.';

  const words = statementText.split(' ');

  const metrics = [
    {
      id: 'men',
      value: String(stats.playersCount),
      label: tx('Futbolistas masculinos activos', 'Active men footballers'),
      href: lp('/jugadores'),
    },
    {
      id: 'women',
      value: String(stats.womenPlayersCount),
      label: tx('Jugadoras en padrón exclusivo', 'Dedicated women players directory'),
      href: lp('/jugadoras'),
    },
    {
      id: 'staff',
      value: String(stats.staffCount),
      label: tx('Profesionales de cuerpo técnico', 'Coaching & technical staff'),
      href: lp('/profesionales'),
    },
    {
      id: 'clubs',
      value: String(stats.clubsCount),
      label: tx('Clubes y agencias registradas', 'Registered clubs & agencies'),
      href: lp('/clubes'),
    },
  ];

  const statementRef = useRef<HTMLParagraphElement>(null);
  const windowSectionRef = useRef<HTMLDivElement>(null);
  const windowStageRef = useRef<HTMLDivElement>(null);
  const windowImgRef = useRef<HTMLImageElement>(null);

  // Efecto Ink-Fill palabra por palabra vinculado al scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const updateFill = () => {
      ticking = false;
      const el = statementRef.current;
      if (!el) return;
      const spans = el.querySelectorAll<HTMLSpanElement>('[data-word]');
      if (!spans.length) return;

      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      const start = vh * 0.85;
      const end = vh * 0.32;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
      const litCount = Math.round(progress * spans.length);

      spans.forEach((span, idx) => {
        span.style.opacity = idx <= litCount ? '1' : '0.3';
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(updateFill);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateFill();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isEn]);

  // Escena Opening Window: La Bombonera iluminada nace enmarcada y se abre a pantalla completa
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let current = 0;
    let target = 0;
    let running = false;

    const readProgress = () => {
      const sec = windowSectionRef.current;
      if (!sec) return 0;
      const rect = sec.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return Math.max(0, Math.min(1, -rect.top / (scrollable * 0.78)));
    };

    const tick = () => {
      const stage = windowStageRef.current;
      const img = windowImgRef.current;
      if (!stage || !img) {
        running = false;
        return;
      }

      const diff = target - current;
      current = Math.abs(diff) > 0.0005 ? current + diff * 0.09 : target;

      const isMobile = window.innerWidth < 768;
      const maxInsetY = isMobile ? 14 : 16;
      const maxInsetX = isMobile ? 7 : 19;

      const insetY = ((1 - current) * maxInsetY).toFixed(2);
      const insetX = ((1 - current) * maxInsetX).toFixed(2);
      const scale = (1.12 - current * 0.12).toFixed(3);

      stage.style.clipPath = `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}%)`;
      img.style.transform = `scale(${scale})`;

      if (Math.abs(target - current) > 0.0005) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onScroll = () => {
      target = readProgress();
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    current = target = readProgress();
    running = true;
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      data-nav-theme="light"
      aria-label={tx('Manifiesto de captación para clubes', 'Club scouting manifesto')}
      className="relative z-10 w-full bg-[#F4F2EC] text-[#111614] pt-28 sm:pt-40"
    >
      <div className="jl-wrap">
        <div className="max-w-4xl mx-auto text-center">
          <p
            ref={statementRef}
            className="text-[clamp(1.45rem,2.35vw,2.2rem)] leading-[1.28] font-medium tracking-[-0.02em] text-[#111614]"
          >
            {words.map((word, idx) => (
              <React.Fragment key={`${locale}-${idx}`}>
                <span data-word className="transition-opacity duration-150">
                  {word}
                </span>
                {idx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6" data-reveal>
            <Link href={lp('/empleos/nueva')} className="jl-btn jl-btn--ink">
              {tx('Publicar convocatoria gratis', 'Post free trial or vacancy')}
            </Link>
            <Link href={lp('/clubes')} className="jl-text-link text-[#111614]">
              {tx(
                `Ver directorio de instituciones (${stats.clubsCount})`,
                `Browse verified clubs directory (${stats.clubsCount})`
              )}
            </Link>
          </div>
        </div>

        {/* Fila editorial limpia de 4 métricas reales en vivo */}
        <div
          className="mt-24 sm:mt-32 pb-20 sm:pb-28 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center"
          data-reveal
        >
          {metrics.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col items-center no-underline"
            >
              <span className="jl-display text-[clamp(2.25rem,3.8vw,3.5rem)] font-bold text-[#111614] group-hover:text-[#16A34A] transition-colors tabular-nums">
                {item.value}
              </span>
              <span className="mt-2 text-sm sm:text-[15px] text-[#3A433E] max-w-[24ch]">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Opening Window 215svh — La Bombonera nocturna abriéndose a pantalla completa */}
      <div ref={windowSectionRef} data-nav-theme="dark" className="relative w-full h-[215svh]">
        <div className="sticky top-0 h-[100svh] w-full overflow-clip flex items-center justify-center">
          <div
            ref={windowStageRef}
            className="relative w-full h-full overflow-clip bg-[#111614] will-change-[clip-path]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={windowImgRef}
              src="/images/b2b/argentina-estadio-noche.jpg"
              alt={tx(
                'Vista nocturna del césped y las tribunas iluminadas de La Bombonera en Buenos Aires',
                'Night floodlit pitch and packed stands at La Bombonera stadium in Buenos Aires'
              )}
              width={1920}
              height={1280}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center will-change-transform brightness-[0.84]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,13,12,0.34) 0%, rgba(10,13,12,0) 30%, rgba(10,13,12,0.82) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 jl-wrap py-8 sm:py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[#ECEAE4]">
              <h2 className="jl-display text-[clamp(1.85rem,3.4vw,3rem)] font-bold max-w-[19ch]">
                {tx(
                  'Captación conectada entre Argentina, América y Europa.',
                  'Connected scouting across Argentina, the Americas, and Europe.'
                )}
              </h2>
              <p className="text-sm sm:text-base text-[#ECEAE4]/88 max-w-[42ch]">
                {tx(
                  'Tus ofertas y pruebas se indexan automáticamente en Google for Jobs y llegan a talentos libres con disponibilidad nacional e internacional.',
                  'Your squad vacancies and open trials index automatically on Google for Jobs, reaching free agents ready to relocate domestically or abroad.'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   CAPÍTULO III: GALERÍA DOCUMENTAL ASIMÉTRICA EN PIEDRA CALIZA (#EAE7DF)
   con revelaciones vinculadas al scroll (curtain-up, wipe-left, wipe-right)
   ============================================================================ */
export function B2bDocumentaryGallery({ locale }: { locale: Locale }) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  return (
    <section
      data-nav-theme="light"
      aria-label={tx(
        'Captación en fútbol masculino, femenino y cuerpo técnico',
        'Scouting across men’s football, women’s football, and coaching staff'
      )}
      className="w-full bg-[#EAE7DF] text-[#111614] py-28 sm:py-40"
    >
      <div className="jl-wrap space-y-28 sm:space-y-40">
        {/* SPREAD 1: UEFA Champions League a ras de césped (curtain-up) + Filtros Biométricos */}
        <div className="jl-grid items-center gap-y-12">
          <div className="col-span-12 md:col-span-6 lg:col-span-6">
            <EditorialPhotoSlot
              src="/images/b2b/europa-champions-cancha.jpg"
              alt={tx(
                'Futbolistas profesionales ingresando al césped en cuartos de final de la UEFA Champions League',
                'Professional footballers stepping onto the grass in the UEFA Champions League quarter-finals'
              )}
              aspectClass="aspect-[3/2]"
              objectPositionClass="object-center"
              revealVariant="curtain-up"
              width={1200}
              height={800}
              caption={tx(
                'Fútbol europeo de máxima exigencia: filtrá por pasaporte comunitario UE, altura mínima y perfil hábil.',
                'Top-flight European standards: filter directly by EU passport, minimum height, and preferred foot.'
              )}
            />
          </div>

          <div
            className="col-span-12 md:col-span-6 lg:col-start-8 lg:col-span-5 space-y-6"
            data-reveal
          >
            <h2 className="jl-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold text-[#111614]">
              {tx(
                'Evaluá biometría y video antes de citar a cancha.',
                'Evaluate biometrics and video before trial day.'
              )}
            </h2>

            <p className="text-base sm:text-lg leading-relaxed text-[#1E2522] max-w-[50ch]">
              {tx(
                'Dejá atrás las planillas sueltas y los mensajes por Instagram sin datos básicos. Cruzá puesto natural, categoría, pierna hábil, altura en centímetros y situación contractual en segundos.',
                'Leave behind scattered spreadsheets and incomplete DMs. Cross-filter natural position, age bracket, preferred foot, height in centimeters, and contract status in seconds.'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3">
              <div className="bg-[#F4F2EC] p-5">
                <p className="font-semibold text-[#111614] text-[15px]">
                  {tx('Pasaporte UE y movilidad', 'EU Passport & relocation')}
                </p>
                <p className="mt-1.5 text-sm text-[#3A433E] leading-relaxed">
                  {tx(
                    'Identificá al instante jugadores con ciudadanía europea o disponibilidad para incorporarse fuera de su país.',
                    'Instantly surface players holding European citizenship or availability for international transfers.'
                  )}
                </p>
              </div>
              <div className="bg-[#F4F2EC] p-5">
                <p className="font-semibold text-[#111614] text-[15px]">
                  {tx('Compactos listos para ver', 'Instant highlight reels')}
                </p>
                <p className="mt-1.5 text-sm text-[#3A433E] leading-relaxed">
                  {tx(
                    'Cada ficha integra enlaces de video y credencial QR para validar la identidad del jugador en el predio.',
                    'Every dossier embeds match highlight video and a printable QR pass for training-ground check-in.'
                  )}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <Link href={lp('/jugadores')} className="jl-btn jl-btn--ink">
                {tx('Abrir buscador de jugadores', 'Open player explorer')}
              </Link>
              <Link href={lp('/jugadores/pasaporte-ue')} className="jl-text-link text-[#111614]">
                {tx('Ver perfiles con Pasaporte UE', 'Browse EU Passport holders')}
              </Link>
            </div>
          </div>
        </div>

        {/* SPREAD 2: Narrativa Fútbol Femenino (izq) + Retrato Vertical 2:3 UEFA Women's Champions League (wipe-left) */}
        <div className="jl-grid items-center gap-y-12">
          <div
            className="col-span-12 md:col-span-6 lg:col-span-6 order-2 md:order-1 space-y-6"
            data-reveal
          >
            <h2 className="jl-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold text-[#111614]">
              {tx(
                'Padrón exclusivo para el crecimiento del Fútbol Femenino.',
                'A dedicated directory built for Women’s Football.'
              )}
            </h2>

            <p className="text-base sm:text-lg leading-relaxed text-[#1E2522] max-w-[48ch]">
              {tx(
                'Separamos de forma nativa los directorios y las convocatorias de Fútbol Masculino y Fútbol Femenino para que cada cuerpo técnico trabaje sobre un padrón limpio y específico.',
                'We natively separate Men’s and Women’s directories and trial listings so your coaching staff works inside a focused, dedicated talent pool.'
              )}
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-[#3A433E] max-w-[48ch]">
              {tx(
                'Al publicar una prueba u oferta de plantel elegís la rama correspondiente y las futbolistas registradas ven la convocatoria destacada automáticamente.',
                'When publishing an open trial or squad vacancy, select Women’s Football and registered players receive your opening automatically.'
              )}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <Link href={lp('/jugadoras')} className="jl-btn jl-btn--ink">
                {tx('Explorar jugadoras libres', 'Explore women players')}
              </Link>
              <Link href={lp('/empleos/nueva')} className="jl-text-link text-[#111614]">
                {tx('Publicar convocatoria femenina', 'Post women’s trial')}
              </Link>
            </div>
          </div>

          <div className="col-span-12 md:col-span-5 lg:col-start-8 lg:col-span-5 order-1 md:order-2">
            <EditorialPhotoSlot
              src="/images/b2b/europa-femenino-champions.jpg"
              alt={tx(
                'Futbolistas profesionales celebrando en la final de la UEFA Women Champions League',
                'Professional women footballers celebrating during the UEFA Women Champions League final'
              )}
              aspectClass="aspect-[2/3]"
              objectPositionClass="object-top"
              revealVariant="wipe-left"
              width={853}
              height={1280}
              caption={tx(
                'Final de la UEFA Women’s Champions League: visibilidad profesional y filtros propios para planteles femeninos.',
                'UEFA Women’s Champions League Final: professional visibility and dedicated filters for women’s squads.'
              )}
            />
          </div>
        </div>

        {/* SPREAD 3: Premier League Emirates Stadium (wipe-right) + 5 Departamentos de Cuerpo Técnico */}
        <div className="jl-grid items-center gap-y-12">
          <div className="col-span-12 md:col-span-6 lg:col-span-6">
            <EditorialPhotoSlot
              src="/images/b2b/europa-premier-banco-dt.jpg"
              alt={tx(
                'Vista táctica de partido oficial de Premier League en el Emirates Stadium de Londres',
                'Tactical pitch view during an official Premier League match at Emirates Stadium in London'
              )}
              aspectClass="aspect-[4/3]"
              objectPositionClass="object-center"
              revealVariant="wipe-right"
              width={1024}
              height={768}
              caption={tx(
                'Premier League, Emirates Stadium: incorporá entrenadores, videoanalistas, médicos y utileros verificados.',
                'Premier League, Emirates Stadium: recruit licensed coaches, video analysts, medical doctors, and kit staff.'
              )}
            />
          </div>

          <div
            className="col-span-12 md:col-span-6 lg:col-start-8 lg:col-span-5 space-y-6"
            data-reveal
          >
            <h2 className="jl-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold text-[#111614]">
              {tx(
                'Cinco departamentos para completar tu cuerpo técnico.',
                'Five departments to complete your technical staff.'
              )}
            </h2>

            <p className="text-base leading-relaxed text-[#1E2522] max-w-[48ch]">
              {tx(
                'Además de futbolistas, podés publicar vacantes en la Bolsa de Staff o contactar directamente especialistas en Dirección Técnica, Cuerpo Médico, Scouting y Videoanálisis, Utilería y Gestión Deportiva.',
                'Beyond players, post vacancies on our Staff Board or directly contact specialists across Coaching, Sports Medicine, Scouting & Video Analysis, Kit Operations, and Club Management.'
              )}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <Link href={lp('/profesionales')} className="jl-btn jl-btn--ink">
                {tx('Explorar cuerpo técnico', 'Explore coaching staff')}
              </Link>
              <Link
                href={lp('/empleos?offerType=staff')}
                className="jl-text-link text-[#111614]"
              >
                {tx('Ver bolsa de staff activa', 'View active staff board')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   CAPÍTULO IV: ESCENA INTERACTIVA 5/7 EN NOCHE PROFUNDA (#0C100F)
   Acordeón fluido con grid-template-rows + lienzo de producto sincronizado
   ============================================================================ */
type B2bToolId = 'publicacion' | 'ats' | 'shortlist' | 'directorio';

export function B2bToolsInteractiveStory({
  locale,
  stats,
}: {
  locale: Locale;
  stats: B2bVisualStats;
}) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const [activeTool, setActiveTool] = useState<B2bToolId>('publicacion');

  const tools: Array<{
    id: B2bToolId;
    name: string;
    summary: string;
    ctaText: string;
    ctaHref: string;
    secondaryText: string;
    secondaryHref: string;
  }> = [
    {
      id: 'publicacion',
      name: tx('Publicación en 1 paso', '1-Step Vacancy Publishing'),
      summary: tx(
        'Sin muros previos ni formularios largos. Completás nombre de tu institución, ciudad/país y requisitos deportivos en un único envío para salir en vivo al instante.',
        'Zero multi-page setup walls. Fill in your club name, city/country, and positional criteria in one submission to go live immediately.'
      ),
      ctaText: tx('Publicar búsqueda ahora', 'Post search now'),
      ctaHref: lp('/empleos/nueva'),
      secondaryText: tx('Ver convocatorias activas', 'View active trials'),
      secondaryHref: lp('/empleos'),
    },
    {
      id: 'ats',
      name: tx('Embudo ATS y Planilla de Cancha', 'Sporting ATS & Pitch Sheet'),
      summary: tx(
        'Clasificá cada postulación en Recibidos, En revisión, Preseleccionados o Citados a prueba. Exportá el listado a Excel o imprimí la Planilla A4 para evaluar en el predio.',
        'Move every applicant across Received, Under Review, Shortlisted, or Trial Invited. Export to CSV/Excel or print the A4 Pitch Sheet for training-ground evaluation.'
      ),
      ctaText: tx('Crear cuenta de Club', 'Create Club account'),
      ctaHref: lp('/registro?role=scout'),
      secondaryText: tx('Explorar futbolistas', 'Browse footballers'),
      secondaryHref: lp('/jugadores'),
    },
    {
      id: 'shortlist',
      name: tx('Carpetas PDF para el DT', 'Shareable PDF Shortlists'),
      summary: tx(
        'Marcá perfiles con "+ Carpeta" en cualquier listado y generá un enlace privado o dossier PDF limpio con biometría, historial y videos listo para enviar por WhatsApp.',
        'Mark profiles with "+ Shortlist" across any directory to generate a clean private link or printable PDF dossier with biometrics and video links for WhatsApp.'
      ),
      ctaText: tx('Armar carpeta en el padrón', 'Build shortlist in directory'),
      ctaHref: lp('/jugadores'),
      secondaryText: tx('Ver padrón femenino', 'Browse women directory'),
      secondaryHref: lp('/jugadoras'),
    },
    {
      id: 'directorio',
      name: tx('Perfil Oficial en /clubes', 'Verified Profile on /clubes'),
      summary: tx(
        'Tu club, academia o agencia suma una página institucional indexada con escudo, categoría competitiva, ubicación y todas sus búsquedas vigentes.',
        'Your club, academy, or agency receives a public institutional profile featuring your crest, competition tier, location, and active openings.'
      ),
      ctaText: tx('Ver clubes registrados', 'Browse registered clubs'),
      ctaHref: lp('/clubes'),
      secondaryText: tx('Registrar mi institución', 'Register institution'),
      secondaryHref: lp('/registro?role=scout'),
    },
  ];

  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="b2b-tools-heading"
      className="w-full bg-[#0C100F] text-[#ECEAE4] py-28 sm:py-40"
    >
      <div className="jl-wrap">
        <div className="jl-grid items-end gap-y-6 mb-16 sm:mb-24" data-reveal>
          <div className="col-span-12 lg:col-span-7">
            <h2
              id="b2b-tools-heading"
              className="jl-display text-[clamp(2.1rem,3.8vw,3.5rem)] font-bold text-[#ECEAE4]"
            >
              {tx(
                'Cuatro herramientas en una misma mesa de trabajo.',
                'Four scouting tools sharing one clean workspace.'
              )}
            </h2>
          </div>
          <p className="col-span-12 lg:col-start-9 lg:col-span-4 text-base text-[#B6BEB9] leading-relaxed">
            {tx(
              'Seleccioná cada módulo para recorrer el flujo completo desde la vacante hasta la citación en cancha.',
              'Select each module to preview the workflow from open vacancy to pitch-day invitation.'
            )}
          </p>
        </div>

        <div className="jl-grid items-start gap-y-12">
          {/* Selector izquierdo con expansión animada grid-rows */}
          <div
            className="col-span-12 lg:col-span-5 flex flex-col gap-3"
            role="tablist"
            aria-label={tx('Herramientas para clubes', 'Club scouting tools')}
          >
            {tools.map((tool) => {
              const isSelected = activeTool === tool.id;
              return (
                <div
                  key={tool.id}
                  className={`p-6 sm:p-7 transition-colors duration-300 ${
                    isSelected ? 'bg-[#151C19]' : 'bg-transparent hover:bg-[#111715]'
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    id={`b2b-tool-tab-${tool.id}`}
                    aria-selected={isSelected}
                    aria-controls={`b2b-tool-panel-${tool.id}`}
                    onClick={() => setActiveTool(tool.id)}
                    onMouseEnter={() => setActiveTool(tool.id)}
                    className="w-full text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22C55E] flex items-baseline justify-between gap-4"
                  >
                    <h3
                      className={`jl-display uppercase text-[clamp(1.5rem,2.3vw,2.15rem)] font-bold transition-colors ${
                        isSelected ? 'text-[#ECEAE4]' : 'text-[#ECEAE4]/55'
                      }`}
                    >
                      {tool.name}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 shrink-0 transition-colors ${
                        isSelected ? 'bg-[#22C55E]' : 'bg-white/15'
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[15px] leading-relaxed text-[#C8D0CC]">{tool.summary}</p>
                      <div className="mt-6 flex flex-wrap items-center gap-5">
                        <Link href={tool.ctaHref} className="jl-btn jl-btn--pitch">
                          {tool.ctaText}
                        </Link>
                        <Link href={tool.secondaryHref} className="jl-text-link text-[#ECEAE4]">
                          {tool.secondaryText}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Panel derecho de producto con superficies editoriales limpias */}
          <div className="col-span-12 lg:col-start-6 lg:col-span-7" data-ui>
            {activeTool === 'publicacion' && (
              <div
                role="tabpanel"
                id="b2b-tool-panel-publicacion"
                aria-labelledby="b2b-tool-tab-publicacion"
                className="bg-[#151C19] p-6 sm:p-8 space-y-6 animate-[jl-rise-in_420ms_cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0C100F] p-5">
                  <div>
                    <p className="text-[13px] text-[#B6BEB9]">
                      {tx('Alta institucional + búsqueda unificada', 'Unified club setup & vacancy')}
                    </p>
                    <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                      {tx('Formulario Único en /empleos/nueva', 'Single-Screen Form on /empleos/nueva')}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] text-[13px] font-semibold">
                    {tx('Menos de 2 min', 'Under 2 min')}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx('1. Identidad del club o agencia', '1. Club or agency identity')}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Nombre oficial, tipo de institución y ciudad/país guardados automáticamente en tu primer envío.',
                          'Official name, organization type, and city/country saved automatically on your first post.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Automático', 'Automatic')}
                    </span>
                  </div>

                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx('2. Rama y perfil táctico buscado', '2. Branch & tactical criteria')}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Definí si buscás Fútbol Masculino, Fútbol Femenino o Profesional de Staff, categoría y viáticos.',
                          'Choose Men’s Football, Women’s Football, or Technical Staff along with age group and terms.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Indexado', 'Indexed')}
                    </span>
                  </div>

                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx('3. Difusión en Google for Jobs', '3. Google for Jobs distribution')}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Marcado estructurado JSON-LD automático para captar postulantes desde buscadores.',
                          'Automatic Schema.org JobPosting markup to attract candidates directly from search engines.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Activo', 'Active')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTool === 'ats' && (
              <div
                role="tabpanel"
                id="b2b-tool-panel-ats"
                aria-labelledby="b2b-tool-tab-ats"
                className="bg-[#151C19] p-6 sm:p-8 space-y-6 animate-[jl-rise-in_420ms_cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0C100F] p-5">
                  <div>
                    <p className="text-[13px] text-[#B6BEB9]">
                      {tx('Panel privado de gestión de candidatos', 'Private candidate management board')}
                    </p>
                    <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                      {tx('Embudo Deportivo de 4 Estados', '4-Stage Sporting ATS Funnel')}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 bg-[#22C55E]/15 text-[#22C55E] text-[13px] font-semibold">
                    {tx('Excel + Planilla A4', 'CSV + A4 Pitch Sheet')}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { stage: tx('Recibidos', 'Received'), num: '34', highlight: false },
                    { stage: tx('En revisión', 'Under Review'), num: '14', highlight: false },
                    { stage: tx('Preselección', 'Shortlisted'), num: '06', highlight: true },
                    { stage: tx('Citados', 'Trial Invited'), num: '04', highlight: true },
                  ].map((col) => (
                    <div key={col.stage} className="bg-[#0C100F] p-4">
                      <span className="block text-[13px] text-[#B6BEB9]">{col.stage}</span>
                      <span
                        className={`jl-display text-3xl font-bold tabular-nums mt-1 block ${
                          col.highlight ? 'text-[#22C55E]' : 'text-[#ECEAE4]'
                        }`}
                      >
                        {col.num}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-sm text-[#C8D0CC] leading-relaxed">
                  {tx(
                    'Filtrá los inscriptos de cada búsqueda por pierna hábil o estatura mínima, abrí su video sin cambiar de pantalla y descargá la Planilla de Cancha lista para el día de prueba.',
                    'Filter applicants inside any vacancy by preferred foot or minimum height, watch embedded match reels inline, and print your Pitch Evaluation Sheet for trial day.'
                  )}
                </p>
              </div>
            )}

            {activeTool === 'shortlist' && (
              <div
                role="tabpanel"
                id="b2b-tool-panel-shortlist"
                aria-labelledby="b2b-tool-tab-shortlist"
                className="bg-[#151C19] p-6 sm:p-8 space-y-6 animate-[jl-rise-in_420ms_cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0C100F] p-5">
                  <div>
                    <p className="text-[13px] text-[#B6BEB9]">
                      {tx('Presentación ejecutiva para cuerpo técnico', 'Executive dossier for coaching staff')}
                    </p>
                    <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                      {tx('Terna Comparativa Imprimible', 'Printable Comparative Shortlist')}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 bg-[#ECEAE4] text-[#0A0D0C] text-[13px] font-semibold">
                    PDF / WhatsApp
                  </span>
                </div>

                <div className="space-y-2.5">
                  {[
                    {
                      role: tx('Arquero · 22 años · 1.89 m', 'Goalkeeper · 22 yrs · 1.89 m'),
                      detail: tx('Perfil Zurdo · Pasaporte Comunitario UE · Video HD', 'Left-Footed · EU Passport · HD Video'),
                    },
                    {
                      role: tx('Marcador Central · 21 años · 1.87 m', 'Center-Back · 21 yrs · 1.87 m'),
                      detail: tx('Perfil Zurdo · Pase en su poder · Video HD', 'Left-Footed · Free Agent · HD Video'),
                    },
                    {
                      role: tx('Centrodelantero · 20 años · 1.85 m', 'Striker · 20 yrs · 1.85 m'),
                      detail: tx('Ambidiestro · Inferiores AFA · Video HD', 'Two-Footed · Academy Trained · HD Video'),
                    },
                  ].map((item) => (
                    <div
                      key={item.role}
                      className="bg-[#0C100F] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-[#ECEAE4] text-[15px]">{item.role}</p>
                        <p className="text-sm text-[#B6BEB9] mt-0.5">{item.detail}</p>
                      </div>
                      <span className="text-[13px] text-[#22C55E] font-medium shrink-0">
                        {tx('En carpeta', 'Shortlisted')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTool === 'directorio' && (
              <div
                role="tabpanel"
                id="b2b-tool-panel-directorio"
                aria-labelledby="b2b-tool-tab-directorio"
                className="bg-[#151C19] p-6 sm:p-8 space-y-6 animate-[jl-rise-in_420ms_cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0C100F] p-5">
                  <div>
                    <p className="text-[13px] text-[#B6BEB9]">
                      {tx('Presencia institucional verificada', 'Verified institutional presence')}
                    </p>
                    <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                      {tx('Directorio Público /clubes', 'Public Directory /clubes')}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] text-[13px] font-semibold tabular-nums">
                    {stats.clubsCount} {tx('instituciones', 'organizations')}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#C8D0CC] leading-relaxed">
                  {tx(
                    'Cada club, academia o agencia verificada cuenta con su propia URL institucional mostrando escudo, liga o categoría competitiva, ubicación y listado en vivo de convocatorias abiertas.',
                    'Every verified club, academy, or agency gets a dedicated public page showcasing its crest, competition tier, headquarters, and live open trials.'
                  )}
                </p>

                <div className="grid grid-cols-2 gap-3 bg-[#0C100F] p-5">
                  <div>
                    <span className="block text-[13px] text-[#B6BEB9]">
                      {tx('Convocatorias vigentes', 'Active openings today')}
                    </span>
                    <span className="jl-display text-3xl font-bold text-[#ECEAE4] tabular-nums mt-1 block">
                      {stats.activeJobsCount}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[13px] text-[#B6BEB9]">
                      {tx('Costo institucional', 'Institutional cost')}
                    </span>
                    <span className="jl-display text-3xl font-bold text-[#22C55E] tabular-nums mt-1 block">
                      $0
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   CAPÍTULO VI: ACORDEÓN FLUIDO + CIERRE CON WORDMARK MONUMENTAL AUTO-AJUSTADO
   ============================================================================ */
export function B2bFaqAndMonumentalClosing({
  locale,
  faqs,
}: {
  locale: Locale;
  faqs: Array<{ q: string; a: string }>;
}) {
  const isEn = locale === 'en';
  const tx = (es: string, en: string) => (isEn ? en : es);
  const lp = (path: string) => localizePathname(path, locale);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const wordmarkRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = wordmarkRef.current;
    if (!el) return;

    const fitWordmark = () => {
      const parent = el.parentElement;
      if (!parent) return;
      const targetWidth = parent.clientWidth;
      if (targetWidth <= 0) return;

      let size = 100;
      el.style.fontSize = `${size}px`;
      const range = document.createRange();
      range.selectNodeContents(el);
      const measured = range.getBoundingClientRect().width;
      if (measured > 0) {
        size = (size * targetWidth) / measured;
        el.style.fontSize = `${Math.floor(size)}px`;
      }
    };

    fitWordmark();
    document.fonts?.ready.then(fitWordmark);
    window.addEventListener('resize', fitWordmark, { passive: true });
    return () => window.removeEventListener('resize', fitWordmark);
  }, []);

  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="b2b-faq-heading"
      className="w-full bg-[#0A0D0C] text-[#ECEAE4] pt-28 sm:pt-40 pb-16 sm:pb-24"
    >
      <div className="jl-wrap">
        <div className="jl-grid gap-y-12" data-reveal>
          <div className="col-span-12 lg:col-span-4">
            <h2
              id="b2b-faq-heading"
              className="jl-display text-[clamp(2.05rem,3.6vw,3.25rem)] font-bold text-[#ECEAE4]"
            >
              {tx('Preguntas frecuentes de clubes.', 'Frequently asked by clubs.')}
            </h2>
            <p className="mt-4 text-[15px] text-[#B6BEB9] leading-relaxed max-w-[32ch]">
              {tx(
                'Respuestas directas para dirigentes, secretarios técnicos, coordinadores y captadores.',
                'Direct answers for club executives, sporting directors, academy coordinators, and scouts.'
              )}
            </p>
          </div>

          <div className="col-span-12 lg:col-start-6 lg:col-span-7 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`transition-colors duration-200 ${
                    isOpen ? 'bg-[#141B18]' : 'bg-[#0F1513] hover:bg-[#131A17]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full p-6 text-left cursor-pointer flex items-baseline justify-between gap-6 text-base sm:text-lg font-medium text-[#ECEAE4]"
                  >
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className={`text-xl leading-none text-[#22C55E] transition-transform duration-300 shrink-0 ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-[15px] sm:text-base leading-relaxed text-[#B6BEB9] max-w-[58ch]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cierre Monumental con Wordmark calibrado de borde a borde */}
        <div className="mt-28 sm:mt-40 bg-[#121816] p-6 sm:p-12 lg:p-16" data-reveal>
          <div className="w-full overflow-clip select-none mb-12 sm:mb-16">
            <p
              ref={wordmarkRef}
              aria-hidden="true"
              className="jl-display uppercase font-bold text-[#ECEAE4] whitespace-nowrap leading-[0.84] m-0 tracking-[-0.03em]"
            >
              JUGADOR LIBRE
            </p>
          </div>

          <div className="jl-grid items-end gap-y-8">
            <div className="col-span-12 lg:col-span-7">
              <h2 className="jl-display uppercase text-[clamp(2rem,4.4vw,3.75rem)] font-bold text-[#ECEAE4]">
                {tx(
                  'Tu próximo refuerzo ya está entrenando.',
                  'Your next signing is already training.'
                )}
              </h2>
              <p className="mt-3 text-base text-[#B6BEB9] max-w-[48ch]">
                {tx(
                  'Registrá tu institución gratis o publicá tu primera búsqueda en un solo paso para empezar a recibir fichas técnicas con video hoy mismo.',
                  'Register your club for free or publish your first vacancy in one step to start receiving verified player profiles with match footage today.'
                )}
              </p>
            </div>

            <div className="col-span-12 lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
              <Link href={lp('/registro?role=scout')} className="jl-btn jl-btn--pitch">
                {tx('Registrar mi Club gratis', 'Register Club Free')}
              </Link>
              <Link href={lp('/empleos/nueva')} className="jl-btn jl-btn--paper">
                {tx('Publicar en 1 paso', 'Post in 1 step')}
              </Link>
            </div>
          </div>
        </div>

        {/* Créditos de fotografías reales con licencia abierta */}
        <p className="mt-8 text-xs text-[#6D7671] leading-relaxed">
          {tx(
            'Fotografías reales de fútbol argentino y europeo bajo licencia Creative Commons: Estadio Monumental por Jimmy Baikovicius (CC BY-SA 2.0), La Bombonera por Steven Newton (CC BY 2.0), UEFA Champions League por gowestphoto (CC BY 2.0), UEFA Women’s Champions League por Steffen Prößdorf (CC BY-SA 4.0) y Premier League Emirates Stadium por wonker (CC BY 2.0).',
            'Authentic Argentine and European football photography under Creative Commons licenses: Estadio Monumental by Jimmy Baikovicius (CC BY-SA 2.0), La Bombonera by Steven Newton (CC BY 2.0), UEFA Champions League by gowestphoto (CC BY 2.0), UEFA Women’s Champions League by Steffen Prößdorf (CC BY-SA 4.0), and Premier League Emirates Stadium by wonker (CC BY 2.0).'
          )}
        </p>
      </div>
    </section>
  );
}
