'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export interface EditorialPhotoSlotProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  caption?: string;
  width?: number;
  height?: number;
  className?: string;
  parallaxSpeed?: number;
}

/**
 * Marco fotográfico editorial con apertura suave y deriva parallax controlada (< 7%).
 * Si no se pasa `src`, preserva un espacio arquitectónico limpio para futuras fotos.
 */
export function EditorialPhotoSlot({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  caption,
  width = 1280,
  height = 960,
  className = '',
  parallaxSpeed = 0.05,
}: EditorialPhotoSlotProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!src) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const updateParallax = () => {
      ticking = false;
      const box = wrapRef.current;
      const img = imgRef.current;
      if (!box || !img) return;

      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;

      const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
      const shiftPercent = Math.max(-6, Math.min(6, centerOffset * parallaxSpeed * 100));
      img.style.transform = `scale(1.1) translate3d(0, ${shiftPercent.toFixed(2)}%, 0)`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateParallax();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [src, parallaxSpeed]);

  return (
    <figure className={`m-0 ${className}`}>
      <div
        ref={wrapRef}
        className={`jl-shutter w-full ${aspectClass} bg-[#DCD8CE] overflow-clip relative`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center block will-change-transform"
          />
        ) : (
          <div className="w-full h-full flex items-end p-6 bg-[#DCD8CE] text-[#3A433E]">
            <span className="text-sm">{alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-3.5 text-[14px] leading-relaxed text-[#3A433E] max-w-[46ch]">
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
        {/* SPREAD 1: Pelota en punto penal (Vertical 3:4 izq) + Narrativa de la Ficha Digital (der) */}
        <div className="jl-grid items-center gap-y-12">
          <div className="col-span-12 md:col-span-6 lg:col-span-5">
            <EditorialPhotoSlot
              src="/images/editorial/pelota-punto-penal.jpg"
              alt={tx(
                'Pelota de cuero tradicional sobre el punto penal de cal húmeda',
                'Traditional leather football resting on a damp chalk penalty spot'
              )}
              aspectClass="aspect-[3/4]"
              width={960}
              height={1280}
              caption={tx(
                'Datos concretos que un captador necesita evaluar en menos de treinta segundos.',
                'The exact data a club scout needs to evaluate a player in under thirty seconds.'
              )}
            />
          </div>

          <div className="col-span-12 md:col-span-6 lg:col-start-7 lg:col-span-6 space-y-6" data-reveal>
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

        {/* SPREAD 2: Narrativa de Transparencia (izq) + Red de arco al amanecer (Horizontal 4:3 der) */}
        <div className="jl-grid items-center gap-y-12">
          <div
            className="col-span-12 md:col-span-6 lg:col-span-5 order-2 md:order-1 space-y-6"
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

          <div className="col-span-12 md:col-span-6 lg:col-start-6 lg:col-span-7 order-1 md:order-2">
            <EditorialPhotoSlot
              src="/images/editorial/arco-red-amanecer.jpg"
              alt={tx(
                'Vista desde detrás de la red del arco hacia un estadio de ascenso al amanecer',
                'View from behind the goal net looking out onto a lower-division stadium at dawn'
              )}
              aspectClass="aspect-[4/3]"
              width={1280}
              height={960}
              caption={tx(
                'Búsquedas con categoría, fecha, ubicación exacta y enlace oficial verificado.',
                'Listings complete with age group, date, exact venue, and verified official source link.'
              )}
            />
          </div>
        </div>

        {/* SPREAD 3: Díptico asimétrico de Vestuario y Captación en Tribuna */}
        <div className="jl-grid items-start gap-y-12">
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <EditorialPhotoSlot
              src="/images/editorial/vestuario-botines.jpg"
              alt={tx(
                'Botines de cuero y medias blancas sobre el banco de madera de un vestuario',
                'Leather football boots and white socks on a wooden dressing room bench'
              )}
              aspectClass="aspect-[3/4]"
              width={960}
              height={1280}
              caption={tx(
                'Jugadores libres con el pase en su poder listos para incorporarse.',
                'Out-of-contract free agents holding their own registration, ready to sign immediately.'
              )}
            />
          </div>

          <div className="col-span-12 md:col-span-7 lg:col-start-6 lg:col-span-7 md:mt-20">
            <EditorialPhotoSlot
              src="/images/editorial/tribuna-scouting.jpg"
              alt={tx(
                'Captador con planilla y cronómetro siguiendo una práctica desde la tribuna de cemento',
                'Club scout with clipboard and stopwatch evaluating a training session from the concrete stands'
              )}
              aspectClass="aspect-[3/2]"
              width={1500}
              height={1000}
              caption={tx(
                'Los captadores preseleccionan perfiles con video antes de convocar al entrenamiento en cancha.',
                'Scouts shortlist profiles through match footage before inviting players to on-pitch trials.'
              )}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
