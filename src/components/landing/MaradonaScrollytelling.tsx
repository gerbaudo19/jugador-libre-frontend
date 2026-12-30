'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

interface StoryBeat {
  id: string;
  label: string;
  title: string;
  body: string;
}

/**
 * Curva normalizada (0..1) ágil y fluida en 3 actos:
 * 1) Pelota y mano arriba (0.00 - 0.30)
 * 2) Rostro, camiseta 10 y duelo aéreo (0.30 - 0.68)
 * 3) Piernas, botines y césped del Azteca (0.68 - 1.00)
 */
function normalizedCameraCurve(p: number): number {
  const smoothstep = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  if (p <= 0.22) {
    return (p / 0.22) * 0.14;
  }
  if (p <= 0.44) {
    return 0.14 + smoothstep(0.22, 0.44, p) * 0.36;
  }
  if (p <= 0.64) {
    return 0.5 + ((p - 0.44) / 0.2) * 0.12;
  }
  if (p <= 0.88) {
    return 0.62 + smoothstep(0.64, 0.88, p) * 0.33;
  }
  return 0.95 + ((p - 0.88) / 0.12) * 0.05;
}

export function MaradonaScrollytelling() {
  const { tx } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const photoTrackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const mobileProgressFillRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState<number>(0);

  const beats: StoryBeat[] = [
    {
      id: 'anticipation',
      label: tx('La anticipación', 'Anticipation'),
      title: tx('La oportunidad dura un segundo.', 'Opportunity lasts a split second.'),
      body: tx(
        'En el fútbol real no hay segundas tomas. Tener tu ficha técnica digital con video lista define si llegás antes o mirás desde afuera.',
        'Real football offers no second takes. Having your digital player profile and match footage ready decides whether you get there first or watch from the sidelines.'
      ),
    },
    {
      id: 'duel',
      label: tx('El duelo', 'The duel'),
      title: tx('Sin pedir permiso frente a nadie.', 'Without asking anyone’s permission.'),
      body: tx(
        'Tu puesto, pierna hábil, estatura y jugadas reales llegan directo a los captadores y cuerpos técnicos, sin representantes ni peajes.',
        'Your position, preferred foot, height, and match highlights reach club scouts and coaching staffs directly—no agents, no gatekeepers, no fees.'
      ),
    },
    {
      id: 'roots',
      label: tx('La raíz', 'The roots'),
      title: tx('Del potrero al plantel profesional.', 'From local pitches to the pro squad.'),
      body: tx(
        'Cada carrera empieza sobre tierra y cal. Conectamos futbolistas libres y especialistas con clubes verificados manualmente.',
        'Every career starts on dirt and chalk lines. We connect free-agent footballers and technical staff directly with manually verified clubs.'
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

      // Interpolación ágil y directa para evitar sensación de pesadez
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0005) {
        currentP += diff * 0.18;
      } else {
        currentP = targetP;
      }

      // En celular vertical o pantalla baja horizontal (< 520px alto) el track mide 166% (recorrido máx 39.75%);
      // en pantallas >= 640px con suficiente altura el track mide 225% (recorrido máx 55.5%).
      const isMobile = window.innerWidth < 640 || window.innerHeight < 520;
      const maxPanPercent = isMobile ? 39.75 : 55.5;
      const panPercent = normalizedCameraCurve(currentP) * maxPanPercent;
      track.style.transform = `translate3d(0, -${panPercent.toFixed(3)}%, 0)`;

      const progressScale = Math.max(0.08, currentP).toFixed(3);
      if (fill) {
        fill.style.transform = `scaleY(${progressScale})`;
      }
      if (mobileFill) {
        mobileFill.style.transform = `scaleX(${progressScale})`;
      }

      // Encuadre arquitectónico sutil al cerrar la escena en escritorio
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
      aria-label={tx('Historia visual de Jugador Libre', 'Jugador Libre visual story')}
      className="relative w-full h-[235svh] sm:h-[285svh] bg-[#0A0D0C] text-[#ECEAE4]"
    >
      {/* Escenario fijo a pantalla completa (100svh): recorrido ágil en 3 actos */}
      <div className="sticky top-0 h-[100svh] w-full overflow-clip">
        <div ref={frameRef} className="relative w-full h-full overflow-clip bg-[#0A0D0C]">
          {/* Ventana fotográfica calibrada:
              - En celular (<640px): ventana superior/central de 58svh bajo la barra para que entren completos el guante, el puño de Diego y la pelota sin recorte lateral excesivo.
              - En escritorio (>=640px): escenario inmersivo 100% de alto. */}
          <div className="absolute inset-x-0 top-[52px] h-[58svh] sm:top-0 sm:h-full overflow-clip">
            <div
              ref={photoTrackRef}
              className="absolute top-0 left-0 w-full h-[166%] sm:h-[225%] will-change-transform pointer-events-none select-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/maradona-mano-de-dios.jpg"
                alt={tx(
                  'Diego Maradona elevándose frente a Peter Shilton en el Estadio Azteca, México 1986',
                  'Diego Maradona rising above Peter Shilton at Estadio Azteca, Mexico 1986'
                )}
                width={833}
                height={1024}
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover object-[47%_top] sm:object-center brightness-[0.92] contrast-[1.03]"
              />
            </div>

            {/* Fundido suave superior e inferior para integrar la ventana móvil y el zócalo editorial */}
            <div
              className="absolute inset-0 pointer-events-none sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,13,12,0.28) 0%, rgba(10,13,12,0) 16%, rgba(10,13,12,0.08) 70%, rgba(10,13,12,1) 100%)',
              }}
            />
          </div>

          {/* Oscurecimiento suave en escritorio exclusivamente en cabecera y base */}
          <div
            className="hidden sm:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,13,12,0.42) 0%, rgba(10,13,12,0.04) 24%, rgba(10,13,12,0.12) 58%, rgba(10,13,12,0.86) 100%)',
            }}
          />

          {/* Riel lateral derecho de progreso de cámara (escritorio/tablet) */}
          <aside
            aria-label={tx('Posición de encuadre', 'Camera frame position')}
            className="hidden sm:flex fixed-none absolute right-6 lg:right-9 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-3"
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

          {/* Composición editorial despejada: zócalo inferior compacto en móvil e inmersivo en escritorio */}
          <div className="relative z-10 h-full jl-wrap flex flex-col justify-end pb-5 sm:pb-11 pt-16">
            {/* Indicador compacto de acto para celulares */}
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

            <div className="jl-grid items-end gap-y-3 sm:gap-y-6">
              {/* Títulos y textos superpuestos en grilla 1/1 con transición fluida sin saltos */}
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
                      <HeadingTag className="jl-display text-[clamp(1.7rem,4vw,3.75rem)] leading-[1.05] font-bold text-[#ECEAE4] max-w-[16ch]">
                        {beat.title}
                      </HeadingTag>
                    </div>
                  );
                })}
              </div>

              {/* Columna derecha del zócalo: párrafo sincronizado + acciones limpias */}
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
                  <Link href="/registro" className="jl-btn jl-btn--pitch">
                    {tx('Crear mi ficha gratis', 'Create free profile')}
                  </Link>
                  <Link href="/empleos" className="jl-text-link text-[#ECEAE4]">
                    {tx('Explorar convocatorias', 'Explore open trials')}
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
