'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { AdSlot } from '@/components/ads/AdSlot';
import {
  BookOpen,
  User,
  Building,
  Search,
  Check,
  MessageCircle,
  Shield,
  ArrowRight,
} from 'lucide-react';

interface GuideSection {
  id: string;
  title: string;
  badge: string;
  summary: string;
  steps: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

const PLAYER_SECTIONS_ES: GuideSection[] = [
  {
    id: 'registro-jugador',
    title: '1. Registro de cuenta y menores de edad',
    badge: 'Paso inicial',
    summary:
      'Crea tu cuenta gratuita como futbolista libre. Si tienes entre 12 y 17 años, contarás con protección reforzada de datos.',
    steps: [
      'Ingresa a /registro y selecciona la opción "Futbolista".',
      'Completa tu nombre, apellido, correo electrónico y una contraseña segura (mínimo 8 caracteres, 1 mayúscula y 1 número).',
      'Si eres menor de 18 años, al guardar tu Ficha Técnica deberás marcar la casilla de Autorización Parental confirmando el permiso de tu padre, madre o tutor legal.',
    ],
    ctaLabel: 'Ir a registro',
    ctaHref: '/registro?rol=player',
  },
  {
    id: 'ficha-tecnica',
    title: '2. Completar tu Ficha Técnica en 4 pasos',
    badge: 'Obligatorio para postular',
    summary:
      'Tu Ficha Técnica es tu CV deportivo digital con biometría verificable, historial de clubes y videos de jugadas.',
    steps: [
      'Pestaña 1 (Biometría y Posición): Sube tu foto de perfil, indica tu fecha de nacimiento, altura (cm), peso (kg), posición principal/secundaria, pierna hábil y tu WhatsApp en formato internacional (ej. +5491112345678).',
      'Pestaña 2 (Trayectoria): Agrega los clubes, divisiones inferiores o ligas donde jugaste. Se ordenan automáticamente del más reciente al más antiguo.',
      'Pestaña 3 (Videos Externos): Vincula hasta 5 enlaces de YouTube, Vimeo o Google Drive público (/file/d/...). Marca con la estrella (★) tu mejor video como Destacado.',
      'Pestaña 4 (Previsualización): Revisa cómo te ven los clubes y abre tu enlace público.',
    ],
    ctaLabel: 'Abrir mi ficha técnica',
    ctaHref: '/wizard/ficha-tecnica',
  },
  {
    id: 'tarjeta-qr',
    title: '3. Tarjeta credencial con código QR para pruebas',
    badge: 'Visorías presenciales',
    summary:
      'Lleva tu código QR en el celular o impreso cuando asistas a pruebas presenciales para que los captadores escaneen tu perfil al instante.',
    steps: [
      'Abre tu Ficha Técnica o tu perfil público (/perfil/[tu-id]) y toca el botón "Tarjeta QR".',
      'Muestra el código QR desde tu celular al reclutador o presiona "Imprimir / Guardar PDF" para descargar tu credencial deportiva.',
      'Usa también el botón "Compartir Ficha" para enviarla por WhatsApp o colocarla en tu biografía de Instagram.',
    ],
    ctaLabel: 'Explorar directorio',
    ctaHref: '/jugadores',
  },
  {
    id: 'postulacion-1-click',
    title: '4. Buscar convocatorias y postulación directa',
    badge: 'Oportunidades',
    summary:
      'Filtra pruebas oficiales por puesto, edad y condición económica, y postúlate enviando tu ficha con un solo clic.',
    steps: [
      'Ingresa a /empleos y filtra por tu posición, condición económica (Sueldo, Viáticos, Hospedaje, Amateur) o activa el botón "Aptas para mi edad".',
      'Dentro de la convocatoria, haz clic en "Enviar Solicitud / Postularme" y añade un mensaje opcional breve para el club.',
      'Si detectas una oferta fraudulenta o que exige dinero para probarte, utiliza el botón "Reportar" para alertar a moderación.',
    ],
    ctaLabel: 'Ver convocatorias abiertas',
    ctaHref: '/empleos',
  },
  {
    id: 'seguimiento-notificaciones',
    title: '5. Mis solicitudes, notificaciones e invitaciones de clubes',
    badge: 'Seguimiento activo',
    summary:
      'Recibe alertas en la campana superior y por email cuando un club revise tu perfil o te invite directamente a una prueba.',
    steps: [
      'Revisa la campana de notificaciones en la barra superior para enterarte al instante si un club actualizó tu estado o te envió una Invitación Directa.',
      'En /mis-solicitudes puedes seguir el estado de cada postulación: Recibido, En Revisión, Preseleccionado o Finalizado.',
    ],
    ctaLabel: 'Ver mis solicitudes',
    ctaHref: '/mis-solicitudes',
  },
  {
    id: 'destacar-perfil-top15',
    title: '6. Destacar tu perfil en Página 1 (Top 15)',
    badge: 'Máxima visibilidad',
    summary:
      'Posiciona tu ficha de jugador, jugadora o cuerpo técnico entre los primeros 15 resultados de la Página 1 para que clubes y captadores te vean primero.',
    steps: [
      'Asegúrate de tener tu ficha completa y activa (como Futbolista en /jugadores o como Staff en /profesionales).',
      'Ingresa a /destacar, verifica los cupos libres en tu directorio (máximo 15 plazas por sección) y elige el plan de 14 días ($6.000 ARS) o 30 días ($10.000 ARS).',
      'Completa el pago único seguro con Mercado Pago: al acreditarse, tu perfil sube automáticamente al Top 15 de la Página 1 y puedes extender los días cuando quieras.',
    ],
    ctaLabel: 'Destacar mi perfil ahora',
    ctaHref: '/destacar',
  },
];

const PLAYER_SECTIONS_EN: GuideSection[] = [
  {
    id: 'registro-jugador',
    title: '1. Account registration & underage protection',
    badge: 'Getting started',
    summary:
      'Create your free account as a free-agent player. Players aged 12 to 17 receive reinforced data and privacy protection.',
    steps: [
      'Go to /registro and select the "Player" account type.',
      'Enter your first name, last name, email address, and a strong password (minimum 8 characters, 1 uppercase letter, and 1 number).',
      'If you are under 18, when saving your Player Profile you will be asked to complete the Parental Authorization box confirming consent from your parent or legal guardian.',
    ],
    ctaLabel: 'Go to sign up',
    ctaHref: '/registro?rol=player',
  },
  {
    id: 'ficha-tecnica',
    title: '2. Complete your Player Profile in 4 steps',
    badge: 'Required to apply',
    summary:
      'Your Player Profile is your digital football CV featuring verifiable biometrics, club history, and highlight videos.',
    steps: [
      'Step 1 (Biometrics & Position): Upload your profile photo, enter your birth date, height (cm), weight (kg), primary/secondary position, preferred foot, and WhatsApp number in international format (e.g. +5491112345678).',
      'Step 2 (Club History): Add the clubs, youth academies, or leagues where you played. Entries are automatically sorted from most recent to oldest.',
      'Step 3 (Highlight Videos): Link up to 5 public YouTube, Vimeo, or Google Drive (/file/d/...) URLs. Star (★) your best clip as Featured.',
      'Step 4 (Preview): Review how clubs see your profile and open your public link.',
    ],
    ctaLabel: 'Open my player profile',
    ctaHref: '/wizard/ficha-tecnica',
  },
  {
    id: 'tarjeta-qr',
    title: '3. QR credential card for in-person trials',
    badge: 'On-site trials',
    summary:
      'Carry your QR code on your phone or printed when attending open trials so scouts can scan your profile instantly.',
    steps: [
      'Open your Player Profile editor or your public profile (/perfil/[your-id]) and click "QR Card".',
      'Show the QR code on your phone to the scout or click "Print / Save PDF" to download your physical player credential.',
      'Use the "Share Profile" button to send your link via WhatsApp or add it to your Instagram bio.',
    ],
    ctaLabel: 'Explore player directory',
    ctaHref: '/jugadores',
  },
  {
    id: 'postulacion-1-click',
    title: '4. Browse open trials & 1-click applications',
    badge: 'Opportunities',
    summary:
      'Filter official club trials by position, age, and compensation tier, and apply with a single click.',
    steps: [
      'Visit /empleos and filter by position, compensation tier (Contract, Expenses Covered, Semi-Pro, Amateur), or toggle "Eligible for my age".',
      'Inside any listing, click "Submit Application / Apply" and optionally include a short note for the club.',
      'If you spot a suspicious listing or anyone requesting money for a trial, use the "Report" button to alert moderation immediately.',
    ],
    ctaLabel: 'Browse open trials',
    ctaHref: '/empleos',
  },
  {
    id: 'seguimiento-notificaciones',
    title: '5. My applications, alerts & direct club invitations',
    badge: 'Live tracking',
    summary:
      'Receive alerts in the top notification bell and via email whenever a club reviews your profile or invites you directly to a trial.',
    steps: [
      'Check the notification bell in the top navigation bar to see instant status updates or Direct Trial Invitations from clubs.',
      'Visit /mis-solicitudes to track every application status: Received, Under Review, Shortlisted, or Closed.',
    ],
    ctaLabel: 'View my applications',
    ctaHref: '/mis-solicitudes',
  },
  {
    id: 'destacar-perfil-top15',
    title: '6. Boost your profile to Page 1 (Top 15)',
    badge: 'Maximum visibility',
    summary:
      'Place your player or coaching-staff profile inside the first 15 slots on Page 1 so clubs and scouts see you first.',
    steps: [
      'Make sure your profile is complete and active (as a Player in /jugadores or as Coaching Staff in /profesionales).',
      'Visit /destacar, check live slot availability (up to 15 slots per directory), and select 14 days ($6,000 ARS) or 30 days ($10,000 ARS).',
      'Complete the one-time Mercado Pago checkout: once confirmed, your profile moves into the Page 1 Top 15 automatically and you can extend days anytime.',
    ],
    ctaLabel: 'Boost my profile now',
    ctaHref: '/destacar',
  },
];

const CLUB_SECTIONS_ES: GuideSection[] = [
  {
    id: 'membrete-institucional',
    title: '1. Alta institucional y sello de club verificado',
    badge: 'Identidad oficial',
    summary:
      'Configura el escudo, categoría de competencia y datos oficiales de tu club, academia o agencia de representación.',
    steps: [
      'Regístrate en /registro eligiendo el rol "Club / Visor".',
      'Completa tu Membrete Institucional en /wizard/perfil-institucional subiendo tu escudo oficial, ciudad, país, sitio web y teléfono.',
      'Solicita u obtén el sello "Entidad Verificada" para destacar tus convocatorias con máxima confianza ante los futbolistas.',
    ],
    ctaLabel: 'Configurar perfil institucional',
    ctaHref: '/wizard/perfil-institucional',
  },
  {
    id: 'publicar-convocatorias',
    title: '2. Publicar y administrar convocatorias / pruebas',
    badge: 'Captación',
    summary:
      'Crea búsquedas detallando puesto, rango de edad, pierna hábil y condiciones económicas ofrecidas.',
    steps: [
      'Haz clic en "Publicar Oferta" (/empleos/nueva) e ingresa título, descripción, posición buscada, edad mínima/máxima y condición económica.',
      'Desde /club/mis-busquedas puedes Pausar temporalmente una convocatoria cuando tengas suficientes postulantes, Reactivarla o Cerrarla.',
    ],
    ctaLabel: 'Publicar nueva convocatoria',
    ctaHref: '/empleos/nueva',
  },
  {
    id: 'scouting-proactivo',
    title: '3. Scouting proactivo e invitación directa a jugadores',
    badge: 'Directorio de talentos',
    summary:
      'Busca futbolistas libres con filtros biométricos avanzados y envíales una citación directa a prueba.',
    steps: [
      'Ingresa a /jugadores y filtra por posición, pierna hábil, estatura mínima, rango de edad, país/ciudad, Pasaporte UE, disponibilidad para viajar o Solo con Video.',
      'Abre la ficha de cualquier jugador y pulsa el botón "Invitar a Prueba".',
      'Elige tu convocatoria activa, escribe los detalles de citación y envíala: el jugador quedará automáticamente Preseleccionado y recibirá una alerta inmediata.',
    ],
    ctaLabel: 'Explorar jugadores libres',
    ctaHref: '/jugadores',
  },
  {
    id: 'ats-deportivo',
    title: '4. Embudo de candidatos (ATS) y contacto por WhatsApp',
    badge: 'Gestión de postulantes',
    summary:
      'Evalúa a todos los postulantes de cada búsqueda, filtra por estatura o pie hábil y contáctalos por WhatsApp con 1 clic.',
    steps: [
      'En /club/mis-busquedas haz clic en "Ver Candidatos" sobre cualquier convocatoria.',
      'Filtra la lista por estado (Recibidos, En Revisión, Preseleccionados), pierna hábil o altura mínima.',
      'Cambia el estado del jugador en el embudo (el sistema le avisa automáticamente) y presiona el botón "WhatsApp" para abrir el chat con un mensaje institucional pre-armado.',
    ],
    ctaLabel: 'Ir a mis búsquedas',
    ctaHref: '/club/mis-busquedas',
  },
  {
    id: 'destacar-convocatoria-top15',
    title: '5. Destacar convocatorias en Página 1 (Top 15)',
    badge: 'Mayor alcance',
    summary:
      'Ubica tus pruebas abiertas o búsquedas por puesto en las primeras 15 plazas de /empleos para recibir más postulantes calificados en menos tiempo.',
    steps: [
      'Publica tu búsqueda en /empleos/nueva o abre tu panel en /club/mis-busquedas.',
      'Pulsa el botón "Destacar en 1.ª página (Top 15)" sobre la convocatoria que quieras impulsar (o ingresa directo a /destacar y selecciona tu búsqueda).',
      'Elige el plan de 14 días ($6.000 ARS) o 30 días ($10.000 ARS) con pago único en Mercado Pago para posicionarla en la Página 1 de /empleos.',
    ],
    ctaLabel: 'Destacar una búsqueda',
    ctaHref: '/destacar',
  },
];

const CLUB_SECTIONS_EN: GuideSection[] = [
  {
    id: 'membrete-institucional',
    title: '1. Institutional onboarding & verified club badge',
    badge: 'Official identity',
    summary:
      'Set up the official crest, competition tier, and institutional details of your club, academy, or representation agency.',
    steps: [
      'Register at /registro selecting the "Club / Scout" role.',
      'Complete your Institutional Profile at /wizard/perfil-institucional by uploading your official crest, city, country, website, and contact phone.',
      'Request and obtain the "Verified Organization" badge so your open trials stand out with maximum trust for players and families.',
    ],
    ctaLabel: 'Set up institutional profile',
    ctaHref: '/wizard/perfil-institucional',
  },
  {
    id: 'publicar-convocatorias',
    title: '2. Publish & manage open trials and vacancies',
    badge: 'Recruitment',
    summary:
      'Create listings specifying tactical position, age range, preferred foot, and compensation conditions.',
    steps: [
      'Click "Publish Listing" (/empleos/nueva) and enter the title, description, target position, min/max age, and compensation tier.',
      'From /club/mis-busquedas you can temporarily Pause a trial once you have enough applicants, Resume it, or Close it.',
    ],
    ctaLabel: 'Publish new trial',
    ctaHref: '/empleos/nueva',
  },
  {
    id: 'scouting-proactivo',
    title: '3. Proactive scouting & direct trial invitations',
    badge: 'Talent directory',
    summary:
      'Search free-agent players using advanced biometric filters and send them direct trial invitations.',
    steps: [
      'Go to /jugadores and filter by position, preferred foot, minimum height, age range, country/city, EU Passport, willingness to relocate, or Video Only.',
      'Open any player profile and click "Invite to Trial".',
      'Select your active listing, write the call-up details, and send: the player is automatically marked Shortlisted and receives an instant notification.',
    ],
    ctaLabel: 'Scout free-agent players',
    ctaHref: '/jugadores',
  },
  {
    id: 'ats-deportivo',
    title: '4. Applicant pipeline (ATS) & 1-click WhatsApp contact',
    badge: 'Applicant management',
    summary:
      'Evaluate every applicant per search, filter by height or preferred foot, and message shortlisted players on WhatsApp in 1 click.',
    steps: [
      'At /club/mis-busquedas click "View Applicants" on any published trial or vacancy.',
      'Filter applicants by status (Received, Under Review, Shortlisted), preferred foot, or minimum height.',
      'Update a player’s status in the funnel (they are notified automatically) and click "WhatsApp" to open a chat with a pre-filled institutional message.',
    ],
    ctaLabel: 'Go to my club searches',
    ctaHref: '/club/mis-busquedas',
  },
  {
    id: 'destacar-convocatoria-top15',
    title: '5. Feature open trials on Page 1 (Top 15)',
    badge: 'Higher reach',
    summary:
      'Place your open trials or position vacancies inside the Top 15 slots of /empleos to attract more qualified applicants faster.',
    steps: [
      'Publish your trial at /empleos/nueva or open your club dashboard at /club/mis-busquedas.',
      'Click "Boost to Page 1 (Top 15)" on the listing you want to promote (or go directly to /destacar and pick your active search).',
      'Choose 14 days ($6,000 ARS) or 30 days ($10,000 ARS) with one-time Mercado Pago checkout to pin it on Page 1 of /empleos.',
    ],
    ctaLabel: 'Boost a club listing',
    ctaHref: '/destacar',
  },
];

export function AyudaClientView() {
  const { isEn, tx } = useLanguage();
  const [activeRole, setActiveRole] = useState<'player' | 'scout'>('player');
  const [query, setQuery] = useState('');

  const playerSections = isEn ? PLAYER_SECTIONS_EN : PLAYER_SECTIONS_ES;
  const clubSections = isEn ? CLUB_SECTIONS_EN : CLUB_SECTIONS_ES;
  const currentSections = activeRole === 'player' ? playerSections : clubSections;

  const filteredSections = currentSections.filter((sec) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q) ||
      sec.steps.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Cabecera Arquitectónica */}
        <div className="bg-[#121715] text-[#ECEAE4] border border-white/10 rounded-none p-7 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[#22C55E] text-xs font-mono uppercase tracking-[0.12em]">
            <BookOpen className="w-4 h-4" />
            <span>
              {tx('Centro de ayuda y manuales oficiales', 'Help center & official user guides')}
            </span>
          </div>

          <div className="space-y-3 max-w-2xl">
            <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
              {tx('Manual de usuario de Jugador Libre', 'Jugador Libre User Manual')}
            </h1>
            <p className="text-[15px] sm:text-base text-[#9AA39E] leading-relaxed">
              {tx(
                'Selecciona tu perfil para consultar la guía paso a paso de uso de la plataforma: desde cómo cargar videos y generar tu credencial QR hasta cómo gestionar convocatorias y contactar talentos.',
                'Select your role to browse the step-by-step platform guide: from linking highlight videos and generating your QR credential to managing club trials and contacting players.'
              )}
            </p>
          </div>

          {/* Selector de Manual (Jugador vs Club) y Buscador */}
          <div className="pt-4 border-t border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="inline-flex border border-white/15 bg-[#0A0D0C] rounded-none">
              <button
                type="button"
                onClick={() => setActiveRole('player')}
                data-testid="tab-manual-player"
                className={`px-5 py-3 rounded-none text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                  activeRole === 'player'
                    ? 'bg-[#22C55E] text-[#0A0D0C]'
                    : 'text-[#9AA39E] hover:text-[#ECEAE4]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>{tx('Manual del jugador', 'Player guide')}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRole('scout')}
                data-testid="tab-manual-scout"
                className={`px-5 py-3 rounded-none text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-l border-white/15 transition-colors ${
                  activeRole === 'scout'
                    ? 'bg-[#22C55E] text-[#0A0D0C]'
                    : 'text-[#9AA39E] hover:text-[#ECEAE4]'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>{tx('Manual del club / reclutador', 'Club / Scout guide')}</span>
              </button>
            </div>

            {/* Buscador dentro del manual */}
            <div className="relative flex-1 md:max-w-xs">
              <Search className="w-4 h-4 text-[#9AA39E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tx(
                  'Buscar en el manual (ej. QR, video, WhatsApp)...',
                  'Search guide (e.g. QR, video, WhatsApp)...'
                )}
                data-testid="input-search-manual"
                className="w-full pl-10 pr-4 h-11 text-sm rounded-none bg-[#0E1311] border border-white/15 text-[#ECEAE4] placeholder-[#9AA39E] focus:outline-none focus:border-[#22C55E] transition-colors"
              />
            </div>
          </div>
        </div>

        <AdSlot format="horizontal" />

        {/* Secciones del Manual */}
        <div className="space-y-px bg-white/10 border border-white/10">
          {filteredSections.length === 0 ? (
            <div className="bg-[#121715] text-[#ECEAE4] rounded-none p-12 text-center space-y-4">
              <p className="text-base font-semibold text-[#ECEAE4]">
                {tx(
                  `No encontramos secciones que coincidan con “${query}”`,
                  `No guide sections matched “${query}”`
                )}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-4 py-2.5 rounded-none border border-white/20 bg-[#0A0D0C] hover:border-white/40 text-[#ECEAE4] text-xs font-semibold transition-colors"
              >
                {tx('Ver todo el manual', 'Show full guide')}
              </button>
            </div>
          ) : (
            filteredSections.map((section) => (
              <div
                key={section.id}
                className="bg-[#121715] text-[#ECEAE4] rounded-none p-7 sm:p-9 space-y-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
                  <h2 className="jl-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                    {section.title}
                  </h2>
                  <span className="text-xs font-mono uppercase tracking-[0.1em] text-[#22C55E]">
                    {section.badge}
                  </span>
                </div>

                <p className="text-[15px] sm:text-base text-[#9AA39E] leading-relaxed max-w-[68ch]">
                  {section.summary}
                </p>

                <ul className="space-y-3 pt-1">
                  {section.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[15px] text-[#ECEAE4]/85 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#22C55E] shrink-0 mt-1" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>

                {section.ctaHref && section.ctaLabel && (
                  <div className="pt-3">
                    <Link
                      href={section.ctaHref}
                      className="jl-btn jl-btn--pitch px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] inline-flex items-center gap-2 text-xs font-semibold transition-colors"
                    >
                      <span>{section.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Canales Oficiales de Soporte y Contacto */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/10 border border-white/10">
          <div className="bg-[#121715] text-[#ECEAE4] rounded-none p-7 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#22C55E] flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <span>
                  {tx('Mesa de ayuda y redes oficiales', 'Support desk & official channels')}
                </span>
              </div>
              <h3 className="jl-display text-2xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                {tx(
                  '¿Necesitas asistencia o quieres contactar al equipo?',
                  'Need assistance or want to contact our team?'
                )}
              </h3>
              <p className="text-[15px] text-[#9AA39E] leading-relaxed">
                {tx(
                  'Respondemos consultas de futbolistas, tutores legales y directores de clubes.',
                  'We answer inquiries from players, parents/legal guardians, and club directors.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold transition-colors"
              >
                <span>{tx('Enviar mensaje directo', 'Send direct message')}</span>
              </Link>
              <a
                href="mailto:soportejugadorlibre@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#0A0D0C] hover:bg-white/[0.06] border border-white/15 text-[#ECEAE4] text-xs font-medium transition-colors"
              >
                <span>soportejugadorlibre@gmail.com</span>
              </a>
              <a
                href="https://www.instagram.com/jugadorlibre.arg/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#0A0D0C] hover:bg-white/[0.06] border border-white/15 text-[#ECEAE4] text-xs font-medium transition-colors"
              >
                <span>@jugadorlibre.arg</span>
              </a>
              <a
                href="https://www.linkedin.com/company/145352148"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#0A0D0C] hover:bg-white/[0.06] border border-white/15 text-[#ECEAE4] text-xs font-medium transition-colors"
              >
                <span>{tx('LinkedIn Oficial', 'Official LinkedIn')}</span>
              </a>
            </div>
          </div>

          {/* Enlaces Legales y Soporte */}
          <div className="bg-[#121715] text-[#ECEAE4] rounded-none p-7 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#22C55E] flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>
                  {tx('Seguridad y transparencia deportiva', 'Safety & sporting transparency')}
                </span>
              </div>
              <h3 className="jl-display text-2xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                {tx(
                  '¿Dudas sobre privacidad de menores o normas de uso?',
                  'Questions about minor privacy or platform terms?'
                )}
              </h3>
              <p className="text-[15px] text-[#9AA39E] leading-relaxed">
                {tx(
                  'Consulta nuestros documentos legales oficiales siempre disponibles en la plataforma.',
                  'Review our official legal documents available across the platform at any time.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/terminos"
                className="jl-btn jl-btn--pitch px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-semibold transition-colors"
              >
                {tx('Términos y condiciones', 'Terms & Conditions')}
              </Link>
              <Link
                href="/privacidad"
                className="px-4 py-2.5 rounded-none bg-[#0A0D0C] hover:bg-white/[0.06] border border-white/15 text-[#ECEAE4] text-xs font-semibold transition-colors"
              >
                {tx('Privacidad y menores', 'Privacy & Minors')}
              </Link>
            </div>
          </div>
        </div>

        <AdSlot format="in-article" />
      </div>
    </div>
  );
}
