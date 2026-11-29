'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

const STATEMENT_ES =
  'En cada liga y en cada barrio sobra talento, pero la información viaja dispersa. Ordenamos fichas, clubes y convocatorias en un registro único, abierto y gratuito.';

const STATEMENT_EN =
  'Across every league and neighborhood, talent is everywhere—yet information remains scattered. We bring player profiles, clubs, and open trials together in one open, free registry.';

export function NarrativeManifesto() {
  const { isEn, tx } = useLanguage();
  const STATEMENT_WORDS = isEn ? STATEMENT_EN.split(' ') : STATEMENT_ES.split(' ');

  const metrics = [
    { id: 'profiles', value: '+100', label: tx('Fichas deportivas activas', 'Active player profiles') },
    { id: 'clubs', value: '100%', label: tx('Clubes con revisión manual', 'Manually verified clubs') },
    {
      id: 'staff',
      value: tx('5 áreas', '5 areas'),
      label: tx('Especialidades de cuerpo técnico', 'Coaching & performance areas'),
    },
    {
      id: 'free',
      value: '$0',
      label: tx('Sin comisiones ni intermediarios', 'Zero commissions or middlemen'),
    },
  ];

  const statementRef = useRef<HTMLParagraphElement>(null);
  const windowSectionRef = useRef<HTMLDivElement>(null);
  const windowStageRef = useRef<HTMLDivElement>(null);
  const windowImgRef = useRef<HTMLImageElement>(null);

  // Efecto Ink-Fill suave sobre la declaración central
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
        span.style.opacity = idx <= litCount ? '1' : '0.32';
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

  // Escena Opening Window (estilo Conwest / Atera): la foto del potrero nace enmarcada y se abre a pantalla completa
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
      // Completa la apertura al 78% del recorrido para que descanse a pantalla llena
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
      aria-label={tx('Manifiesto Jugador Libre', 'Jugador Libre Manifesto')}
      className="relative z-10 w-full bg-[#F4F2EC] text-[#111614] pt-28 sm:pt-40"
    >
      {/* Bloque 1: Declaración editorial centrada con aire generoso */}
      <div className="jl-wrap">
        <div className="max-w-4xl mx-auto text-center">
          <p
            ref={statementRef}
            className="text-[clamp(1.45rem,2.35vw,2.2rem)] leading-[1.28] font-medium tracking-[-0.02em] text-[#111614]"
          >
            {STATEMENT_WORDS.map((word, idx) => (
              <React.Fragment key={`${isEn ? 'en' : 'es'}-${idx}`}>
                <span data-word className="transition-opacity duration-150">
                  {word}
                </span>
                {idx < STATEMENT_WORDS.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6" data-reveal>
            <Link href="/jugadores" className="jl-btn jl-btn--ink">
              {tx('Explorar jugadores libres', 'Explore free agents')}
            </Link>
            <Link href="/empleos" className="jl-text-link text-[#111614]">
              {tx('Ver convocatorias vigentes', 'View active trials & openings')}
            </Link>
          </div>
        </div>

        {/* Fila limpia de 4 indicadores reales */}
        <div
          className="mt-24 sm:mt-32 pb-20 sm:pb-28 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center"
          data-reveal
        >
          {metrics.map((item) => (
            <div key={item.id} className="flex flex-col items-center">
              <span className="jl-display text-[clamp(2.25rem,3.8vw,3.5rem)] font-bold text-[#111614] tabular-nums">
                {item.value}
              </span>
              <span className="mt-2 text-sm sm:text-[15px] text-[#3A433E] max-w-[24ch]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bloque 2: Opening Window — La cancha de barrio se abre de ventana enmarcada a pantalla completa */}
      <div ref={windowSectionRef} data-nav-theme="dark" className="relative w-full h-[215svh]">
        <div className="sticky top-0 h-[100svh] w-full overflow-clip flex items-center justify-center">
          <div
            ref={windowStageRef}
            className="relative w-full h-full overflow-clip bg-[#111614] will-change-[clip-path]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={windowImgRef}
              src="/images/editorial/cancha-potrero.jpg"
              alt={tx(
                'Cancha de fútbol de barrio en Argentina con líneas de cal al atardecer',
                'Neighborhood grassroots football pitch in Argentina with chalk lines at dusk'
              )}
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center will-change-transform brightness-[0.86]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,13,12,0.34) 0%, rgba(10,13,12,0) 28%, rgba(10,13,12,0.78) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 jl-wrap py-8 sm:py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[#ECEAE4]">
              <h2 className="jl-display text-[clamp(1.85rem,3.4vw,3rem)] font-bold max-w-[18ch]">
                {tx(
                  'Donde se forman nueve de cada diez futbolistas.',
                  'Where nine out of ten footballers are forged.'
                )}
              </h2>
              <p className="text-sm sm:text-base text-[#ECEAE4]/88 max-w-[40ch]">
                {tx(
                  'Visibilidad federal para jugadores del interior, ligas regionales, divisiones formativas y libres.',
                  'Nationwide and international visibility for regional league players, youth academy prospects, and free agents.'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
