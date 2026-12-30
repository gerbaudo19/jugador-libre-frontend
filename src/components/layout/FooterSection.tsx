'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

const PILLAR_GUIDES = [
  {
    href: '/articulos/como-prepararse-para-una-prueba-de-futbol-afa',
    es: 'Pruebas en clubes AFA',
    en: 'AFA club trial guide',
  },
  {
    href: '/articulos/como-armar-cv-futbolista-profesional',
    es: 'CV y ficha de futbolista',
    en: 'Footballer CV guide',
  },
  {
    href: '/articulos/pase-libre-documentos-libertad-de-accion',
    es: 'Pase libre y libertad de acción',
    en: 'Free-agency release docs',
  },
  {
    href: '/articulos/como-detectar-pruebas-falsas-estafas',
    es: 'Detectar pruebas falsas',
    en: 'Spot fake trial scams',
  },
  {
    href: '/articulos/cuerpo-tecnico-futbol-como-armar-staff-profesional-o-postularte',
    es: 'Cuerpo técnico y staff',
    en: 'Coaching staff careers',
  },
  {
    href: '/articulos/futbol-femenino-convocatorias-profesionalizacion',
    es: 'Fútbol femenino',
    en: 'Women’s football trials',
  },
];

export function FooterSection() {
  const { tx } = useLanguage();

  return (
    <footer className="bg-[#0A0D0C] border-t border-white/[0.08] py-12 text-[13px] text-[#A0A8A3]">
      <div className="jl-wrap space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-[#22C55E]" aria-hidden="true" />
            <span className="jl-display uppercase font-bold text-base tracking-[-0.02em] text-[#ECEAE4]">
              Jugador Libre
            </span>
            <span className="text-[#8A948E]">· {new Date().getFullYear()}</span>
          </div>

          <nav
            aria-label={tx('Enlaces del pie de página', 'Footer navigation')}
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-7 gap-y-2.5 w-full md:w-auto font-medium text-[#A0A8A3]"
          >
            <Link href="/empleos" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Convocatorias', 'Trials & Jobs')}
            </Link>
            <Link href="/jugadores" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Jugadores', 'Players')}
            </Link>
            <Link href="/jugadoras" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Jugadoras', 'Women Players')}
            </Link>
            <Link href="/profesionales" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Cuerpo técnico', 'Coaching Staff')}
            </Link>
            <Link href="/clubes" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Clubes', 'Clubs')}
            </Link>
            <Link href="/para-clubes" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Para clubes', 'For Clubs')}
            </Link>
            <Link href="/pruebas" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Países', 'By Country')}
            </Link>
            <Link href="/articulos" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Editorial', 'Editorial')}
            </Link>
            <Link href="/nosotros" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Nosotros', 'About Us')}
            </Link>
            <Link href="/ayuda" className="py-1 sm:py-0 hover:text-[#ECEAE4] transition-colors">
              {tx('Ayuda', 'Help')}
            </Link>
            <Link
              href="/publicitar"
              className="py-1 sm:py-0 text-[#22C55E] hover:text-[#ECEAE4] font-semibold transition-colors"
            >
              {tx('Publicitar', 'Advertise')}
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-5 text-[#A0A8A3]">
            <a
              href="https://www.instagram.com/jugadorlibre.arg/"
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="hover:text-[#ECEAE4] transition-colors"
              aria-label="Instagram @jugadorlibre.arg"
            >
              Instagram
            </a>
            <a
              href="https://www.linkedin.com/company/145352148"
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="hover:text-[#ECEAE4] transition-colors"
              aria-label="LinkedIn"
            >
              LinkedIn
            </a>
            <Link
              href="/contacto"
              className="hover:text-[#ECEAE4] transition-colors"
              aria-label={tx('Contacto de soporte', 'Support contact')}
            >
              {tx('Contacto', 'Contact')}
            </Link>
            <LanguageSwitcher />
          </div>
        </div>

        {/* Guías pilares rastreables desde toda la plataforma para fortalecer interlinking SEO */}
        <nav
          aria-label={tx('Guías esenciales de fútbol', 'Essential football guides')}
          className="pt-6 border-t border-white/[0.06] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#8A948E]"
        >
          <span className="font-mono uppercase tracking-[0.1em] text-[#ECEAE4]/80">
            {tx('Guías:', 'Guides:')}
          </span>
          {PILLAR_GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="hover:text-[#ECEAE4] transition-colors"
            >
              {tx(g.es, g.en)}
            </Link>
          ))}
        </nav>

        {/* Hubs Geográficos SEO/GEO multi-país para indexación directa */}
        <nav
          aria-label={tx('Pruebas de fútbol por país', 'Football trials by country')}
          className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8A948E]"
        >
          <span className="font-mono uppercase tracking-[0.1em] text-[#ECEAE4]/80">
            {tx('Pruebas por país:', 'Trials by country:')}
          </span>
          <Link href="/pruebas/argentina" className="hover:text-[#ECEAE4] transition-colors">
            Argentina (AFA)
          </Link>
          <Link href="/pruebas/mexico" className="hover:text-[#ECEAE4] transition-colors">
            {tx('México (Visorías)', 'Mexico (Liga MX/TDP)')}
          </Link>
          <Link href="/pruebas/espana" className="hover:text-[#ECEAE4] transition-colors">
            {tx('España (RFEF)', 'Spain (RFEF)')}
          </Link>
          <Link href="/pruebas/chile" className="hover:text-[#ECEAE4] transition-colors">
            Chile (ANFP)
          </Link>
          <Link href="/pruebas/peru" className="hover:text-[#ECEAE4] transition-colors">
            {tx('Perú (FPF)', 'Peru (FPF)')}
          </Link>
          <Link href="/pruebas/colombia" className="hover:text-[#ECEAE4] transition-colors">
            {tx('Colombia (Veedurías)', 'Colombia (FCF)')}
          </Link>
          <Link href="/pruebas/uruguay" className="hover:text-[#ECEAE4] transition-colors">
            Uruguay (AUF)
          </Link>
        </nav>

        <div className="pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#8A948E]">
          <span>
            {tx(
              'Plataforma abierta de captación y registro deportivo.',
              'Open football scouting and player registration platform.'
            )}
          </span>
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <a
              href="https://www.trustedsite.com/verify?host=jugadorlibre.com"
              target="_blank"
              rel="nofollow noopener noreferrer"
              title={tx(
                'Verificación de seguridad TrustedSite Certified Secure',
                'TrustedSite Certified Secure verification'
              )}
              className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#22C55E]/40 bg-[#121715] hover:border-[#22C55E] text-xs font-semibold text-[#ECEAE4] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
              <span>TrustedSite</span>
              <span className="text-[11px] font-mono text-[#22C55E]">
                {tx('Sitio Seguro', 'Certified Secure')}
              </span>
            </a>
            <Link href="/transparencia" className="hover:text-[#ECEAE4] transition-colors">
              {tx('Transparencia', 'Transparency')}
            </Link>
            <Link href="/terminos" className="hover:text-[#ECEAE4] transition-colors">
              {tx('Términos y condiciones', 'Terms & Conditions')}
            </Link>
            <Link href="/privacidad" className="hover:text-[#ECEAE4] transition-colors">
              {tx('Política de privacidad', 'Privacy Policy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
