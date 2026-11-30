'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export type PhotoRevealVariant = 'curtain-up' | 'wipe-left' | 'wipe-right';

export interface EditorialPhotoSlotProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  objectPositionClass?: string;
  caption?: string;
  width?: number;
  height?: number;
  className?: string;
  revealVariant?: PhotoRevealVariant;
  revealDelayMs?: number;
}

/**
 * Marco fotográfico editorial con revelación progresiva vinculada al scroll (View Timeline)
 * y fallback por IntersectionObserver para navegadores sin soporte de animation-timeline.
 */
export function EditorialPhotoSlot({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  objectPositionClass = 'object-center',
  caption,
  width = 1280,
  height = 960,
  className = '',
  revealVariant = 'curtain-up',
  revealDelayMs = 0,
}: EditorialPhotoSlotProps) {
  const figureRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = figureRef.current;
    if (!el) return;

    const supportsScrollTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    if (supportsScrollTimeline || !allowsMotion || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={figureRef}
      data-photo-reveal={revealVariant}
      style={
        revealDelayMs > 0
          ? ({ '--jl-photo-delay': `${revealDelayMs}ms` } as React.CSSProperties)
          : undefined
      }
      className={`jl-photo-reveal m-0 ${className}`}
    >
      <div className={`jl-photo-frame w-full ${aspectClass} bg-[#DCD8CE] overflow-clip relative`}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={`jl-photo-img w-full h-full object-cover ${objectPositionClass} block`}
          />
        ) : (
          <div className="w-full h-full flex items-end p-6 bg-[#DCD8CE] text-[#3A433E]">
            <span className="text-sm">{alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="jl-photo-caption mt-3.5 text-[14px] leading-relaxed text-[#3A433E] max-w-[46ch]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function EditorialPitchGallery() {
  const { tx } = useLanguage();

  return (
    <section
      data-nav-theme="light"
      aria-label={tx('Cómo funciona Jugador Libre en la cancha', 'How Jugador Libre works on the pitch')}
      className="w-full bg-[#EAE7DF] text-[#111614] py-28 sm:py-40"
    >
      <div className="jl-wrap space-y-28 sm:space-y-40">
        {/* SPREAD 1: Sebastián Torrico en vuelo (Vertical 2:3 izq) + Narrativa de la Ficha Digital (der) */}
        <div className="jl-grid items-center gap-y-12">
          <div className="col-span-12 md:col-span-5 lg:col-span-5">
            <EditorialPhotoSlot
              src="/images/editorial/sebastian-torrico.jpg"
              alt={tx(
                'Sebastián Torrico volando a mano cambiada para descolgar una pelota en el ángulo',
                'Goalkeeper Sebastián Torrico flying across the goal to make a one-handed top-corner save'
              )}
              aspectClass="aspect-[2/3]"
              objectPositionClass="object-center"
              revealVariant="curtain-up"
              width={735}
              height={1099}
              caption={tx(
                'Cada atajada, cruce o definición respaldada con datos físicos y video real.',
                'Every decisive save, tackle, or finish backed by physical metrics and match footage.'
              )}
            />
          </div>

          <div className="col-span-12 md:col-span-7 lg:col-start-7 lg:col-span-6 space-y-6" data-reveal>
            <h2 className="jl-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold text-[#111614]">
              {tx(
                'Tu presente deportivo en un solo enlace.',
                'Your entire football profile in a single link.'
              )}
            </h2>

            <p className="text-base sm:text-lg leading-relaxed text-[#1E2522] max-w-[50ch]">
              {tx(
                'Los mensajes sueltos por redes sociales y los currículums en PDF se pierden antes de llegar al cuerpo técnico. En Jugador Libre armás una ficha estandarizada lista para filtrar y compartir.',
                'Scattered social media DMs and static PDF résumés get lost long before reaching the coaching staff. On Jugador Libre, you build a standardized scouting profile ready to filter and share.'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="bg-[#F4F2EC] p-5">
                <p className="font-semibold text-[#111614] text-[15px]">
                  {tx('Biometría y puesto real', 'Biometrics & tactical role')}
                </p>
                <p className="mt-1.5 text-sm text-[#3A433E] leading-relaxed">
                  {tx(
                    'Estatura, peso, pierna hábil, posición natural, variantes tácticas y situación del pase.',
                    'Height, weight, preferred foot, natural position, tactical versatility, and contract status.'
                  )}
                </p>
              </div>
              <div className="bg-[#F4F2EC] p-5">
                <p className="font-semibold text-[#111614] text-[15px]">
                  {tx('Video y credencial QR', 'Match video & QR pass')}
                </p>
                <p className="mt-1.5 text-sm text-[#3A433E] leading-relaxed">
                  {tx(
                    'Compactos de jugadas integrados y tarjeta con código QR para presentar el día de la prueba.',
                    'Embedded highlight reels and a printable QR credential card ready for trial day.'
                  )}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/registro" className="jl-btn jl-btn--ink">
                {tx('Armar mi ficha técnica', 'Build my player profile')}
              </Link>
            </div>
          </div>
        </div>

        {/* SPREAD 2: Narrativa de Transparencia (izq) + Entrenamiento de fútbol al atardecer (Vertical 3:4 der) */}
        <div className="jl-grid items-center gap-y-12">
          <div
            className="col-span-12 md:col-span-6 lg:col-span-6 order-2 md:order-1 space-y-6"
            data-reveal
          >
            <h2 className="jl-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold text-[#111614]">
              {tx(
                'Convocatorias reales sin intermediarios.',
                'Verified trials and openings, zero middlemen.'
              )}
            </h2>

            <p className="text-base sm:text-lg leading-relaxed text-[#1E2522] max-w-[48ch]">
              {tx(
                'Distinguimos con total claridad las pruebas abiertas de captación y las búsquedas directas publicadas por clubes registrados dentro de la plataforma.',
                'We draw a clear line between open scouting trials and direct squad openings posted by registered clubs inside the platform.'
              )}
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-[#3A433E] max-w-[48ch]">
              {tx(
                'Cada institución atraviesa una revisión manual de identidad, sede y responsable deportivo antes de recibir su sello de verificación oficial.',
                'Every club undergoes a manual audit of its legal identity, training ground, and sporting director before earning its official verification badge.'
              )}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <Link href="/empleos" className="jl-btn jl-btn--ink">
                {tx('Ver pruebas y ofertas', 'Browse trials & club openings')}
              </Link>
              <Link href="/articulos" className="jl-text-link text-[#111614]">
                {tx('Leer cómo verificamos clubes', 'Read how we verify clubs')}
              </Link>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 lg:col-start-8 lg:col-span-5 order-1 md:order-2">
            <EditorialPhotoSlot
              src="/images/editorial/entrenamiento-futbol.jpg"
              alt={tx(
                'Futbolistas con pecheras realizando ejercicios de campo durante un entrenamiento al atardecer',
                'Football players in training bibs performing pitch drills during a sunset session'
              )}
              aspectClass="aspect-[3/4]"
              objectPositionClass="object-[50%_58%]"
              revealVariant="wipe-left"
              width={736}
              height={981}
              caption={tx(
                'Prácticas y pruebas abiertas con categoría, sede deportiva y fuente oficial verificada.',
                'Open pitch trials complete with age group, training ground, and verified official source.'
              )}
            />
          </div>
        </div>

        {/* SPREAD 3: Díptico estructurado de Dirección Técnica (4:5 izq) y Videoanálisis en Campo (3:2 der) */}
        <div className="jl-grid items-start gap-y-12">
          <div className="col-span-12 md:col-span-5 lg:col-span-5">
            <EditorialPhotoSlot
              src="/images/editorial/director-tecnico.jpg"
              alt={tx(
                'Director técnico señalando movimientos y relevos sobre una pizarra táctica de vestuario',
                'Head coach pointing out tactical movements and positional roles on a dressing-room flipchart'
              )}
              aspectClass="aspect-[4/5]"
              objectPositionClass="object-top"
              revealVariant="wipe-right"
              width={735}
              height={920}
              caption={tx(
                'Directores técnicos, ayudantes y preparadores físicos con legajo y licencias acreditadas.',
                'Head coaches, assistants, and fitness trainers with accredited coaching licenses.'
              )}
            />
          </div>

          <div className="col-span-12 md:col-span-7 lg:col-start-6 lg:col-span-7 flex flex-col justify-between gap-10 md:pt-4">
            <div className="space-y-4 max-w-[54ch]" data-reveal>
              <h2 className="jl-display text-[clamp(1.9rem,3.3vw,3.1rem)] font-bold text-[#111614]">
                {tx(
                  'De la pizarra táctica al análisis en campo.',
                  'From the tactical board to touchline analysis.'
                )}
              </h2>
              <p className="text-base leading-relaxed text-[#1E2522]">
                {tx(
                  'Los cuerpos técnicos y áreas de captación preseleccionan perfiles con datos biométricos y compactos de video antes de citar al entrenamiento.',
                  'Coaching staffs and scouting departments shortlist candidates using biometric data and match video before inviting them to pitch trials.'
                )}
              </p>
              <div className="pt-1">
                <Link href="/profesionales" className="jl-text-link text-[#111614]">
                  {tx(
                    'Explorar padrón de cuerpo técnico y analistas',
                    'Explore coaching & analyst directory'
                  )}
                </Link>
              </div>
            </div>

            <EditorialPhotoSlot
              src="/images/editorial/videoanalista-cancha.jpg"
              alt={tx(
                'Videoanalista deportivo trabajando con computadora portátil y cámara de seguimiento junto al campo de juego',
                'Sports video analyst working on a laptop beside a pitchside tracking camera during training'
              )}
              aspectClass="aspect-[3/2]"
              objectPositionClass="object-center"
              revealVariant="curtain-up"
              revealDelayMs={140}
              width={735}
              height={490}
              caption={tx(
                'Seguimiento y videoanálisis al pie de la cancha para evaluar rendimiento real.',
                'Pitchside tracking and video analysis built to evaluate real match performance.'
              )}
            />
          </div>
        </div>

        {/* SPREAD 4: Díptico invertido de Utilería y Cuidado del Campo (Texto + Canchero 3:2 izq / Utilero 2:3 der) */}
        <div className="jl-grid items-start gap-y-12">
          <div className="col-span-12 md:col-span-7 lg:col-span-7 order-2 md:order-1 flex flex-col justify-between gap-10 md:pt-4">
            <div className="space-y-4 max-w-[54ch]" data-reveal>
              <h2 className="jl-display text-[clamp(1.9rem,3.3vw,3.1rem)] font-bold text-[#111614]">
                {tx(
                  'El oficio que sostiene cada práctica.',
                  'The craft behind every training day.'
                )}
              </h2>
              <p className="text-base leading-relaxed text-[#1E2522]">
                {tx(
                  'Ningún partido ni entrenamiento arranca sin utileros, cancheros e intendentes de predio. Sumamos un padrón propio para los especialistas que cuidan el césped y ordenan el vestuario.',
                  'No match or session kicks off without kit managers, groundskeepers, and facility staff. We built a dedicated directory for the specialists who maintain the pitch and run the dressing room.'
                )}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                <Link href="/registro" className="jl-btn jl-btn--ink">
                  {tx('Crear perfil de staff', 'Create staff profile')}
                </Link>
                <Link href="/profesionales" className="jl-text-link text-[#111614]">
                  {tx('Ver utileros y cancheros', 'Browse pitch & kit staff')}
                </Link>
              </div>
            </div>

            <EditorialPhotoSlot
              src="/images/editorial/canchero-cesped.jpg"
              alt={tx(
                'Canchero cortando el césped de un estadio profesional con máquina helicoidal',
                'Stadium groundsman mowing championship football turf with a cylinder mower'
              )}
              aspectClass="aspect-[3/2]"
              objectPositionClass="object-center"
              revealVariant="curtain-up"
              revealDelayMs={140}
              width={736}
              height={490}
              caption={tx(
                'Cancheros e intendentes especializados en corte, riego y demarcación de estadios y predios.',
                'Groundskeepers and turf specialists experienced in stadium mowing, irrigation, and pitch markings.'
              )}
            />
          </div>

          <div className="col-span-12 md:col-span-5 lg:col-start-8 lg:col-span-5 order-1 md:order-2">
            <EditorialPhotoSlot
              src="/images/editorial/utilero-vestuario.jpg"
              alt={tx(
                'Utilero de fútbol organizando el bolsón de pelotas sobre el césped antes del entrenamiento',
                'Football club kit manager organizing match balls on the pitch ahead of training'
              )}
              aspectClass="aspect-[2/3]"
              objectPositionClass="object-center"
              revealVariant="wipe-left"
              width={736}
              height={1104}
              caption={tx(
                'Utileros de primera y divisiones formativas a cargo de indumentaria, utilería y viajes.',
                'First-team and academy kit managers handling matchday gear, training balls, and travel logistics.'
              )}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
