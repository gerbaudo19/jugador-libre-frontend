'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

interface ActorTab {
  id: 'futbolistas' | 'clubes' | 'staff';
  name: string;
  summary: string;
  ctaText: string;
  ctaHref: string;
  secondaryText: string;
  secondaryHref: string;
}

export function PlatformPillarsStory() {
  const { tx } = useLanguage();
  const [activeTab, setActiveTab] = useState<'futbolistas' | 'clubes' | 'staff'>('futbolistas');

  const actors: ActorTab[] = [
    {
      id: 'futbolistas',
      name: tx('Futbolistas libres y formativas', 'Free agents & youth prospects'),
      summary: tx(
        'Armá tu ficha deportiva oficial con estatura, pierna hábil, puestos en cancha, historial de clubes y videos integrados. Postulate con un clic a búsquedas verificadas.',
        'Build your official scouting profile with height, preferred foot, pitch positions, club history, and embedded match footage. Apply to verified club openings in one click.'
      ),
      ctaText: tx('Crear ficha de jugador', 'Create player profile'),
      ctaHref: '/registro',
      secondaryText: tx('Ver padrón de jugadores', 'Browse player directory'),
      secondaryHref: '/jugadores',
    },
    {
      id: 'clubes',
      name: tx('Clubes y áreas de captación', 'Clubs & scouting departments'),
      summary: tx(
        'Publicá pruebas abiertas o búsquedas puntuales de plantel tras obtener el sello de verificación manual. Filtrá postulantes en una tabla ordenada y contactá directo sin intermediarios.',
        'Publish open trials or targeted squad vacancies once your club passes manual verification. Filter applicants in a structured board and reach out directly without intermediaries.'
      ),
      ctaText: tx('Registrar institución', 'Register your club'),
      ctaHref: '/registro',
      secondaryText: tx('Ver convocatorias activas', 'View active openings'),
      secondaryHref: '/empleos',
    },
    {
      id: 'staff',
      name: tx('Cuerpo técnico y especialistas', 'Coaching & performance staff'),
      summary: tx(
        'Cinco áreas profesionales con perfil propio: directores técnicos, preparadores físicos, médicos, kinesiólogos, utileros, ojeadores y videoanalistas con licencias acreditadas.',
        'Five dedicated professional departments: head coaches, fitness coaches, team doctors, physiotherapists, kit managers, scouts, and video analysts with accredited licenses.'
      ),
      ctaText: tx('Crear perfil profesional', 'Create staff profile'),
      ctaHref: '/registro',
      secondaryText: tx('Explorar profesionales', 'Explore staff directory'),
      secondaryHref: '/profesionales',
    },
  ];

  const staffDepartments = [
    {
      id: 'coaching',
      dept: tx('Cuerpo Técnico', 'Technical & Coaching Staff'),
      roles: tx(
        'Director Técnico · Ayudante de Campo · Preparador Físico · Entrenador de Arqueros',
        'Head Coach · Assistant Coach · Fitness Coach · Goalkeeping Coach'
      ),
      cred: tx(
        'Licencias ATFA / CONMEBOL Pro, A, B y C',
        'ATFA / CONMEBOL Pro, A, B & C Licenses'
      ),
    },
    {
      id: 'medical',
      dept: tx('Salud y Rendimiento', 'Medical & Performance'),
      roles: tx(
        'Médico Deportólogo · Kinesiólogo · Nutricionista · Psicólogo Deportivo',
        'Sports Physician · Physiotherapist · Sports Nutritionist · Sports Psychologist'
      ),
      cred: tx('Matrícula profesional habilitante', 'Certified medical & clinical license'),
    },
    {
      id: 'scouting',
      dept: tx('Scouting y Datos', 'Scouting & Match Analysis'),
      roles: tx(
        'Videoanalista · Ojeador Territorial · Analista de Rendimiento GPS',
        'Video Analyst · Regional Scout · GPS Performance Analyst'
      ),
      cred: 'Wyscout, LongoMatch, Hudl, Nacsport',
    },
    {
      id: 'operations',
      dept: tx('Campo y Logística', 'Kit & Pitch Operations'),
      roles: tx(
        'Utilero de Plantel · Intendente de Predio · Canchero',
        'First-Team Kit Manager · Training Complex Manager · Groundsman'
      ),
      cred: tx('Experiencia comprobable en clubes y ligas', 'Proven track record across clubs & leagues'),
    },
    {
      id: 'management',
      dept: tx('Gestión y Prensa', 'Sporting Management & Media'),
      roles: tx(
        'Secretario Técnico · Coordinador de Inferiores · Prensa Institucional',
        'Technical Secretary · Academy Director · Club Communications'
      ),
      cred: tx('Coordinación deportiva e institucional', 'Sporting & institutional leadership'),
    },
  ];

  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="ecosystem-heading"
      className="w-full bg-[#0C100F] text-[#ECEAE4] py-28 sm:py-40"
    >
      <div className="jl-wrap">
        <div className="jl-grid items-end gap-y-6 mb-16 sm:mb-24" data-reveal>
          <div className="col-span-12 lg:col-span-7">
            <h2
              id="ecosystem-heading"
              className="jl-display text-[clamp(2.1rem,3.8vw,3.5rem)] font-bold text-[#ECEAE4]"
            >
              {tx(
                'Tres perfiles dentro de un mismo vestuario.',
                'Three roles sharing the same dressing room.'
              )}
            </h2>
          </div>
          <p className="col-span-12 lg:col-start-9 lg:col-span-4 text-base text-[#B6BEB9] leading-relaxed">
            {tx(
              'Seleccioná tu lugar en la cancha para ver qué herramientas tenés disponibles desde el primer día.',
              'Choose your role in the game to see the tools built for you from day one.'
            )}
          </p>
        </div>

        <div className="jl-grid items-start gap-y-12">
          {/* Columna izquierda: Selector editorial interactivo */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-3">
            {actors.map((actor) => {
              const isSelected = activeTab === actor.id;
              return (
                <div
                  key={actor.id}
                  className={`p-6 sm:p-7 transition-colors duration-300 ${
                    isSelected ? 'bg-[#151C19]' : 'bg-transparent hover:bg-[#111715]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab(actor.id)}
                    onMouseEnter={() => setActiveTab(actor.id)}
                    aria-expanded={isSelected}
                    className="w-full text-left cursor-pointer focus:outline-none flex items-baseline justify-between gap-4"
                  >
                    <h3
                      className={`jl-display uppercase text-[clamp(1.65rem,2.5vw,2.25rem)] font-bold transition-colors ${
                        isSelected ? 'text-[#ECEAE4]' : 'text-[#ECEAE4]/55'
                      }`}
                    >
                      {actor.name}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 shrink-0 transition-colors ${
                        isSelected ? 'bg-[#22C55E]' : 'bg-white/15'
                      }`}
                    />
                  </button>

                  {/* Acordeón suave con grid-template-rows */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[15px] leading-relaxed text-[#C8D0CC]">{actor.summary}</p>
                      <div className="mt-6 flex flex-wrap items-center gap-5">
                        <Link href={actor.ctaHref} className="jl-btn jl-btn--pitch">
                          {actor.ctaText}
                        </Link>
                        <Link href={actor.secondaryHref} className="jl-text-link text-[#ECEAE4]">
                          {actor.secondaryText}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Columna derecha: Vista estructurada real del producto (data-ui) sin recortes defectuosos */}
          <div className="col-span-12 lg:col-start-6 lg:col-span-7" data-ui>
            {activeTab === 'futbolistas' && (
              <div className="bg-[#151C19] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-center">
                {/* Retrato vertical íntegro con object-top para respetar cabeza y torso */}
                <div className="sm:col-span-5 aspect-[3/4] bg-[#0C100F] overflow-clip">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/lionel-messi.jpg"
                    alt={tx(
                      'Ejemplo de ficha técnica digital de futbolista en Jugador Libre',
                      'Sample digital footballer scouting profile on Jugador Libre'
                    )}
                    width={640}
                    height={850}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top block"
                  />
                </div>

                <div className="sm:col-span-7 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="px-2.5 py-1 bg-[#22C55E]/15 text-[#22C55E] text-[13px] font-semibold">
                      {tx('Pase en su poder', 'Free agent')}
                    </span>
                    <span className="text-[13px] text-[#B6BEB9]">
                      {tx('Ficha verificada', 'Verified profile')}
                    </span>
                  </div>

                  <div>
                    <p className="jl-display uppercase text-3xl sm:text-4xl font-bold text-[#ECEAE4]">
                      {tx('Ficha Técnica Digital', 'Digital Scouting Profile')}
                    </p>
                    <p className="mt-1 text-sm text-[#B6BEB9]">
                      {tx(
                        'Enganche / Extremo Derecho · Perfil Izquierdo',
                        'Attacking Midfielder / Right Winger · Left-Footed'
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 bg-[#0C100F] p-4">
                    <div>
                      <span className="block text-[13px] text-[#B6BEB9]">
                        {tx('Altura', 'Height')}
                      </span>
                      <span className="block text-base font-semibold text-[#ECEAE4] tabular-nums">
                        1.70 m
                      </span>
                    </div>
                    <div>
                      <span className="block text-[13px] text-[#B6BEB9]">
                        {tx('Peso', 'Weight')}
                      </span>
                      <span className="block text-base font-semibold text-[#ECEAE4] tabular-nums">
                        72 kg
                      </span>
                    </div>
                    <div>
                      <span className="block text-[13px] text-[#B6BEB9]">
                        {tx('Video', 'Video')}
                      </span>
                      <span className="block text-base font-semibold text-[#22C55E]">
                        {tx('Activo', 'Active')}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#C8D0CC] leading-relaxed">
                    {tx(
                      'Incluye historial de divisiones inferiores y clubes, enlace directo a jugadas destacadas y tarjeta imprimible con código QR para pruebas presenciales.',
                      'Includes youth academy and senior club history, direct match highlight links, and a printable QR credential card for in-person trials.'
                    )}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'clubes' && (
              <div className="bg-[#151C19] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0C100F] p-5">
                  <div>
                    <p className="text-[13px] text-[#B6BEB9]">
                      {tx('Protocolo de seguridad institucional', 'Institutional safety protocol')}
                    </p>
                    <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                      {tx('Auditoría Manual de Clubes', 'Manual Club Audit')}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] text-[13px] font-semibold">
                    {tx('Membrete Verificado', 'Verified Club Seal')}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx(
                          '1. Validación de personería y liga',
                          '1. Legal standing & league affiliation'
                        )}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Comprobamos afiliación en AFA, Consejo Federal, ligas regionales o federaciones del exterior.',
                          'We verify active affiliation with AFA, Consejo Federal, regional leagues, or international football associations.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Revisado', 'Verified')}
                    </span>
                  </div>

                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx(
                          '2. Acreditación del captador o coordinador',
                          '2. Scout or sporting director accreditation'
                        )}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Verificamos la identidad del responsable institucional para impedir convocatorias falsas.',
                          'We confirm the identity and mandate of the club representative to prevent fraudulent trial listings.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Revisado', 'Verified')}
                    </span>
                  </div>

                  <div className="bg-[#0C100F] p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#ECEAE4] text-[15px]">
                        {tx(
                          '3. Gestión ordenada de postulantes',
                          '3. Structured applicant management'
                        )}
                      </p>
                      <p className="text-sm text-[#B6BEB9] mt-1">
                        {tx(
                          'Filtrado inmediato por categoría, estatura mínima, pierna hábil y contacto directo por WhatsApp.',
                          'Instant filtering by age group, minimum height, preferred foot, plus one-click direct contact via WhatsApp.'
                        )}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#22C55E] shrink-0">
                      {tx('Habilitado', 'Enabled')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'staff' && (
              <div className="bg-[#151C19] p-6 sm:p-8 space-y-4">
                <div className="flex items-baseline justify-between gap-4 pb-2">
                  <p className="jl-display uppercase text-2xl sm:text-3xl font-bold text-[#ECEAE4]">
                    {tx('Cinco Departamentos Oficiales', 'Five Official Departments')}
                  </p>
                  <span className="text-[13px] text-[#22C55E] font-medium">
                    {tx('Padrón abierto', 'Open directory')}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {staffDepartments.map((d) => (
                    <div
                      key={d.id}
                      className="bg-[#0C100F] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-[#ECEAE4] text-[15px]">{d.dept}</p>
                        <p className="text-sm text-[#B6BEB9] mt-0.5">{d.roles}</p>
                      </div>
                      <span className="text-[13px] text-[#22C55E] sm:text-right shrink-0">
                        {d.cred}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
