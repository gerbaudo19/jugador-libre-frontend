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
  const { tx, isEn } = useLanguage();

  return (
    <footer className="bg-[#0A0D0C] border-t border-white/[0.08] py-12 text-[13px] text-[#A0A8A3]">
      <div className="jl-wrap space-y-10">
        {/* Fila superior: Marca + Redes / Idioma */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-[#22C55E]" aria-hidden="true" />
            <span className="jl-display uppercase font-bold text-base tracking-[-0.02em] text-[#ECEAE4]">
              Jugador Libre
            </span>
            <span className="text-[#8A948E]">· {new Date().getFullYear()}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#A0A8A3]">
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

        {/* Grilla responsiva en 4 columnas para que no se desacomode al hacer zoom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Columna 1: Plataforma */}
          <nav aria-label={tx('Enlaces del pie de página', 'Footer navigation')} className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ECEAE4]/80">
              {tx('Plataforma', 'Platform')}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <Link href="/empleos" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Convocatorias', 'Trials & Jobs')}
              </Link>
              <Link href="/jugadores" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Jugadores', 'Players')}
              </Link>
              <Link href="/jugadoras" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Jugadoras', 'Women Players')}
              </Link>
              <Link href="/profesionales" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Cuerpo técnico', 'Coaching Staff')}
              </Link>
              <Link href="/clubes" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Clubes', 'Clubs')}
              </Link>
              <Link href="/para-clubes" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Para clubes', 'For Clubs')}
              </Link>
              <Link href="/pruebas" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Países', 'By Country')}
              </Link>
              <Link href="/articulos" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Editorial', 'Editorial')}
              </Link>
              <Link href="/nosotros" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Nosotros', 'About Us')}
              </Link>
              <Link href="/ayuda" className="hover:text-[#ECEAE4] transition-colors">
                {tx('Ayuda', 'Help')}
              </Link>
              <Link
                href="/publicitar"
                className="text-[#22C55E] hover:text-[#ECEAE4] font-semibold transition-colors"
              >
                {tx('Publicitar', 'Advertise')}
              </Link>
              <Link
                href="/destacar"
                className="text-[#22C55E] hover:text-[#ECEAE4] font-semibold transition-colors"
              >
                {tx('Destacar Top 15', 'Boost Top 15')}
              </Link>
            </div>
          </nav>

          {/* Columna 2: Guías */}
          <nav aria-label={tx('Guías esenciales de fútbol', 'Essential football guides')} className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ECEAE4]/80">
              {tx('Guías esenciales', 'Essential Guides')}
            </div>
            <div className="flex flex-col gap-2 text-xs text-[#8A948E]">
              {PILLAR_GUIDES.map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="hover:text-[#ECEAE4] transition-colors"
                >
                  {tx(g.es, g.en)}
                </Link>
              ))}
            </div>
          </nav>

          {/* Columna 3: Pruebas por país */}
          <nav aria-label={tx('Pruebas de fútbol por país', 'Football trials by country')} className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ECEAE4]/80">
              {tx('Pruebas por país', 'Trials by Country')}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#8A948E]">
              <Link href="/pruebas/argentina" className="hover:text-[#ECEAE4] transition-colors">
                Argentina (AFA)
              </Link>
              <Link href="/pruebas/mexico" className="hover:text-[#ECEAE4] transition-colors">
                {tx('México (Visorías)', 'Mexico (Liga MX)')}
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
            </div>
          </nav>

          {/* Columna 4: Seguridad, Transparencia y Legal */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ECEAE4]/80">
              {tx('Seguridad y Legal', 'Security & Legal')}
            </div>
            <div>
              <a
                href="https://www.trustedsite.com/verify?host=jugadorlibre.com"
                target="_blank"
                rel="nofollow noopener noreferrer"
                title={tx(
                  'Verificación de seguridad TrustedSite Certified Secure',
                  'TrustedSite Certified Secure verification'
                )}
                className="inline-block hover:opacity-90 transition-opacity"
              >
                <img
                  src={
                    isEn
                      ? '/images/trustedsite-certified-secure-en.svg'
                      : '/images/trustedsite-certified-secure.svg'
                  }
                  alt="TrustedSite Certified Secure"
                  width={92}
                  height={38}
                  loading="lazy"
                  className="h-[38px] w-auto"
                />
              </a>
            </div>
            <div className="flex flex-col gap-2 text-xs text-[#8A948E] pt-1">
              <Link href="/transparencia" className="text-[#ECEAE4] hover:text-[#22C55E] font-medium transition-colors">
                {tx('Transparencia y Seguridad', 'Transparency & Security')}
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

        {/* Barra inferior fija */}
        <div className="pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#8A948E]">
          <span>
            {tx(
              'Plataforma abierta de captación y registro deportivo.',
              'Open football scouting and player registration platform.'
            )}
          </span>
          <span>© {new Date().getFullYear()} Jugador Libre</span>
        </div>
      </div>
    </footer>
  );
}
