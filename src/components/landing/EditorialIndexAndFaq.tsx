'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { AdSlot } from '@/components/ads/AdSlot';

const COUNTRIES = [
  { query: 'Argentina', es: 'Argentina', en: 'Argentina' },
  { query: 'Uruguay', es: 'Uruguay', en: 'Uruguay' },
  { query: 'Brasil', es: 'Brasil', en: 'Brazil' },
  { query: 'Chile', es: 'Chile', en: 'Chile' },
  { query: 'Colombia', es: 'Colombia', en: 'Colombia' },
  { query: 'Paraguay', es: 'Paraguay', en: 'Paraguay' },
  { query: 'Bolivia', es: 'Bolivia', en: 'Bolivia' },
  { query: 'Perú', es: 'Perú', en: 'Peru' },
  { query: 'Ecuador', es: 'Ecuador', en: 'Ecuador' },
  { query: 'México', es: 'México', en: 'Mexico' },
  { query: 'Estados Unidos', es: 'Estados Unidos', en: 'United States' },
  { query: 'España', es: 'España', en: 'Spain' },
  { query: 'Italia', es: 'Italia', en: 'Italy' },
  { query: 'Portugal', es: 'Portugal', en: 'Portugal' },
];

export function EditorialIndexAndFaq() {
  const { tx } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const wordmarkRef = useRef<HTMLParagraphElement>(null);

  const standards = [
    {
      id: 'presentation',
      title: tx('Presentación del jugador', 'Player presentation'),
      before: tx(
        'Videos pesados por WhatsApp y archivos PDF que quedan desactualizados.',
        'Heavy video files over WhatsApp and static PDFs that quickly go out of date.'
      ),
      now: tx(
        'Ficha estructurada con biometría, puestos, pierna hábil y video listo para reproducir.',
        'Structured scouting profile with biometrics, positions, preferred foot, and instant-play video.'
      ),
    },
    {
      id: 'safety',
      title: tx('Seguridad en las pruebas', 'Trial safety & trust'),
      before: tx(
        'Publicaciones anónimas en redes sociales sin saber quién convoca realmente.',
        'Anonymous social media posts with no way of knowing who is actually behind the trial.'
      ),
      now: tx(
        'Clubes revisados manualmente uno por uno antes de mostrar el sello oficial.',
        'Every club manually audited one by one before earning the official verification seal.'
      ),
    },
    {
      id: 'speed',
      title: tx('Tiempos de captación', 'Scouting turnaround'),
      before: tx(
        'Semanas revisando mensajes sueltos sin datos básicos de edad ni estatura.',
        'Weeks spent sorting through scattered messages missing basic age or height data.'
      ),
      now: tx(
        'Filtros exactos en segundos por categoría, posición táctica, perfil y ubicación.',
        'Precision filters in seconds by age group, tactical role, preferred foot, and location.'
      ),
    },
    {
      id: 'staff',
      title: tx('Cuerpo técnico y salud', 'Coaching & medical staff'),
      before: tx(
        'Búsquedas cerradas por recomendación informal con poco alcance federal.',
        'Closed word-of-mouth hiring with limited reach beyond local circles.'
      ),
      now: tx(
        'Directorio propio para técnicos, preparadores físicos, médicos, utileros y analistas.',
        'Dedicated directory for coaches, fitness trainers, doctors, kit managers, and analysts.'
      ),
    },
    {
      id: 'access',
      title: tx('Acceso económico', 'Zero financial barriers'),
      before: tx(
        'Peajes, aranceles de inscripción o porcentajes exigidos por intermediarios.',
        'Gatekeeping fees, pay-to-play registration charges, or agent cuts.'
      ),
      now: tx(
        'Plataforma 100% gratuita para jugadores, profesionales e instituciones.',
        '100% free platform for players, technical professionals, and clubs alike.'
      ),
    },
  ];

  const faqs = [
    {
      id: 'cost',
      q: tx(
        '¿Tiene algún costo crear la ficha o postularse a una convocatoria?',
        'Does it cost anything to create a profile or apply to a trial?'
      ),
      a: tx(
        'No. Jugador Libre es completamente gratuito tanto para futbolistas y profesionales de cuerpo técnico como para los clubes e instituciones que publican búsquedas. No cobramos comisiones ni porcentajes sobre contratos.',
        'No. Jugador Libre is completely free for footballers and coaching staff professionals, as well as for clubs and academies posting vacancies. We charge zero fees and take zero commission on contracts.'
      ),
    },
    {
      id: 'verification',
      q: tx(
        '¿Cómo obtiene un club el sello de institución verificada?',
        'How does a club earn the verified institution seal?'
      ),
      a: tx(
        'Cada club que se registra atraviesa una revisión manual realizada por nuestro equipo para validar su existencia real, sede deportiva y vínculo del responsable de captación antes de habilitar sus ofertas directas.',
        'Every club that registers undergoes a manual review by our team to validate its legal standing, training facilities, and the official mandate of its scouting coordinator before direct listings are enabled.'
      ),
    },
    {
      id: 'difference',
      q: tx(
        '¿Qué diferencia hay entre pruebas abiertas y ofertas directas de clubes?',
        'What is the difference between open trials and direct club openings?'
      ),
      a: tx(
        'Las ofertas directas pertenecen a clubes registrados y auditados dentro de Jugador Libre, donde te postulás con un clic usando tu ficha. Las convocatorias abiertas difundidas por instituciones enlazan siempre a su publicación oficial verificada.',
        'Direct openings are posted by audited clubs registered on Jugador Libre, allowing you to apply in one click with your digital profile. Open trials announced publicly by clubs always link directly to their verified official announcement.'
      ),
    },
    {
      id: 'staff-directory',
      q: tx(
        '¿Quiénes pueden sumarse en el padrón de profesionales y staff?',
        'Who can join the coaching and technical staff directory?'
      ),
      a: tx(
        'Directores técnicos, ayudantes de campo, preparadores físicos, entrenadores de arqueros, médicos, kinesiólogos, nutricionistas, psicólogos deportivos, utileros, cancheros, ojeadores y videoanalistas.',
        'Head coaches, assistant coaches, fitness coaches, goalkeeping coaches, team doctors, physiotherapists, sports nutritionists, sports psychologists, kit managers, groundskeepers, scouts, and video analysts.'
      ),
    },
    {
      id: 'contact',
      q: tx(
        '¿Cómo me contacta un club si le interesa mi perfil?',
        'How does a club contact me if they are interested in my profile?'
      ),
      a: tx(
        'Desde su panel de candidatos, la institución verificada accede a tu ficha completa y abre comunicación directa con vos por WhatsApp o correo electrónico, sin intermediarios.',
        'From their applicant dashboard, verified clubs review your full scouting profile and reach out to you directly via WhatsApp or email—with no middlemen involved.'
      ),
    },
  ];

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
    <>
      {/* CAPÍTULO V: Filas Editoriales Comparativas + Índice Territorial en Alabastro (#F4F2EC) */}
      <section
        data-nav-theme="light"
        aria-labelledby="standard-heading"
        className="w-full bg-[#F4F2EC] text-[#111614] py-28 sm:py-40"
      >
        <div className="jl-wrap">
          <div className="max-w-3xl mb-16 sm:mb-24" data-reveal>
            <h2
              id="standard-heading"
              className="jl-display text-[clamp(2.1rem,3.8vw,3.5rem)] font-bold text-[#111614]"
            >
              {tx(
                'Por qué cambia las reglas del mercado de pases.',
                'Why it rewrites the rules of the transfer market.'
              )}
            </h2>
          </div>

          {/* Lista horizontal editorial (en lugar de tabla gris tradicional) */}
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
                    {tx('Circuito informal', 'Traditional closed circuit')}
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

          {/* Directorio Territorial Limpio */}
          <div className="mt-28 sm:mt-36 jl-grid items-start gap-y-8" data-reveal>
            <div className="col-span-12 lg:col-span-4">
              <h3 className="jl-display uppercase text-[clamp(2rem,3.4vw,3rem)] font-bold text-[#111614]">
                <span className="block">{tx('Búsquedas activas', 'Active scouting')}</span>
                <span className="block">{tx('por país.', 'by country.')}</span>
              </h3>
              <p className="mt-3 text-[15px] text-[#3A433E] max-w-[34ch] leading-relaxed">
                {tx(
                  'Consultá las convocatorias abiertas y ofertas directas publicadas en cada región.',
                  'Explore open trials and direct club vacancies published across every country.'
                )}
              </p>
            </div>

            <ul className="col-span-12 lg:col-start-6 lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4 list-none p-0 m-0">
              {COUNTRIES.map((country) => (
                <li key={country.query}>
                  <Link
                    href={`/empleos?country=${encodeURIComponent(country.query)}`}
                    className="jl-text-link text-base sm:text-[17px] text-[#111614]"
                  >
                    {tx(country.es, country.en)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CAPÍTULO VI: Acordeón Fluido + Cierre Escénico Monumental (#0A0D0C) */}
      <section
        data-nav-theme="dark"
        aria-labelledby="faq-heading"
        className="w-full bg-[#0A0D0C] text-[#ECEAE4] pt-28 sm:pt-40 pb-16 sm:pb-24"
      >
        <div className="jl-wrap">
          <div className="jl-grid gap-y-12" data-reveal>
            <div className="col-span-12 lg:col-span-4">
              <h2
                id="faq-heading"
                className="jl-display text-[clamp(2.05rem,3.6vw,3.25rem)] font-bold text-[#ECEAE4]"
              >
                {tx('Dudas frecuentes antes de entrar.', 'Frequently asked questions.')}
              </h2>
              <p className="mt-4 text-[15px] text-[#B6BEB9] leading-relaxed max-w-[32ch]">
                {tx(
                  'Respuestas claras para futbolistas, familias, cuerpos técnicos y dirigentes.',
                  'Straightforward answers for players, families, coaching staffs, and club executives.'
                )}
              </p>
            </div>

            <div className="col-span-12 lg:col-start-6 lg:col-span-7 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.id}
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

          {/* Bloque publicitario nativo discreto debajo del FAQ */}
          <div className="mt-16">
            <AdSlot format="in-feed" />
          </div>

          {/* Cierre Monumental con Wordmark a ancho completo primero y llamada a la acción debajo */}
          <div className="mt-28 sm:mt-40 bg-[#121816] p-6 sm:p-12 lg:p-16">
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
                  {tx('Tu próximo club ya está buscando.', 'Your next club is already scouting.')}
                </h2>
                <p className="mt-3 text-base text-[#B6BEB9] max-w-[46ch]">
                  {tx(
                    'Creá tu ficha gratuita en cinco minutos o registrá tu institución para empezar a recibir postulantes hoy mismo.',
                    'Create your free profile in five minutes or register your club to start receiving verified applicants today.'
                  )}
                </p>
              </div>

              <div className="col-span-12 lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
                <Link href="/registro" className="jl-btn jl-btn--pitch">
                  {tx('Crear mi ficha gratis', 'Create free profile')}
                </Link>
                <Link href="/empleos" className="jl-btn jl-btn--paper">
                  {tx('Ver convocatorias', 'Explore trials')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
