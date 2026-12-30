'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  ShieldCheck,
  Lock,
  ExternalLink,
  Eye,
  Accessibility,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';

export function TransparenciaClientView() {
  const { tx } = useLanguage();

  const verificationCards = [
    {
      icon: ShieldCheck,
      badge: 'TrustedSite Certified Secure',
      title: tx('Monitoreo continuo de malware y sitio seguro', 'Continuous malware & site security monitoring'),
      description: tx(
        'Verificación externa de integridad del sitio, ausencia de software malicioso, phishing y enlaces seguros en jugadorlibre.com.',
        'External verification of site integrity, zero malware, anti-phishing protection, and safe browsing across jugadorlibre.com.'
      ),
      href: 'https://www.trustedsite.com/verify?host=jugadorlibre.com',
      cta: tx('Ver certificado en TrustedSite', 'Verify on TrustedSite'),
    },
    {
      icon: Lock,
      badge: 'Qualys SSL Labs + HSTS Preload',
      title: tx('Cifrado TLS y transporte estricto (HSTS)', 'TLS encryption & strict transport security (HSTS)'),
      description: tx(
        'Todo el tráfico viaja cifrado bajo HTTPS con cabecera Strict-Transport-Security (max-age=31536000; includeSubDomains; preload).',
        'All traffic is encrypted over HTTPS with Strict-Transport-Security (max-age=31536000; includeSubDomains; preload).'
      ),
      href: 'https://www.ssllabs.com/ssltest/analyze.html?d=jugadorlibre.com',
      cta: tx('Auditar en SSL Labs', 'Inspect on SSL Labs'),
      secondaryHref: 'https://hstspreload.org/?domain=jugadorlibre.com',
      secondaryCta: tx('Estado en HSTS Preload', 'Check HSTS Preload'),
    },
    {
      icon: FileCheck2,
      badge: 'SecurityHeaders + CSP',
      title: tx('Política de seguridad de contenido (CSP)', 'Content Security Policy & HTTP security headers'),
      description: tx(
        'Cabeceras activas: Content-Security-Policy, X-Frame-Options (SAMEORIGIN), X-Content-Type-Options (nosniff), Referrer-Policy y Permissions-Policy.',
        'Active headers: Content-Security-Policy, X-Frame-Options (SAMEORIGIN), X-Content-Type-Options (nosniff), Referrer-Policy, and Permissions-Policy.'
      ),
      href: 'https://securityheaders.com/?q=https%3A%2F%2Fjugadorlibre.com&followRedirects=on',
      cta: tx('Verificar cabeceras HTTP', 'Check SecurityHeaders'),
    },
    {
      icon: Eye,
      badge: 'Google Safe Browsing',
      title: tx('Estado en Navegación Segura de Google', 'Google Safe Browsing transparency status'),
      description: tx(
        'Consulta pública en tiempo real del Informe de Transparencia de Google sobre la seguridad de navegación en jugadorlibre.com.',
        'Live public lookup in Google’s Transparency Report confirming safe browsing status for jugadorlibre.com.'
      ),
      href: 'https://transparencyreport.google.com/safe-browsing/search?url=https:%2F%2Fjugadorlibre.com',
      cta: tx('Consultar en Safe Browsing', 'Check Safe Browsing'),
    },
  ];

  const accessibilityChecks = [
    tx(
      'Navegación por teclado completa y enlace directo “Saltar al contenido principal” en todas las páginas.',
      'Full keyboard navigation and “Skip to main content” landmark on every page.'
    ),
    tx(
      'Contraste alto en paleta oscura (#ECEAE4 sobre #0A0D0C) y tipografía legible tanto en escritorio como en celular.',
      'High-contrast dark palette (#ECEAE4 on #0A0D0C) and clear typography on desktop and mobile.'
    ),
    tx(
      'Etiquetas semánticas HTML5 (header, nav, main, footer), atributos aria-label descriptivos y formularios accesibles.',
      'Semantic HTML5 landmarks (header, nav, main, footer), descriptive aria-labels, and accessible form controls.'
    ),
    tx(
      'Sin ventanas emergentes intrusivas ni bloqueos de lectura; anuncios integrados sin desplazamiento de diseño (Zero-CLS).',
      'Zero intrusive pop-ups or screen-blocking overlays; integrated ad slots engineered for Zero-CLS.'
    ),
  ];

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="space-y-4 border-b border-white/[0.08] pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#121715] border border-[#22C55E]/35 text-[#22C55E] text-xs font-mono uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{tx('Transparencia, Seguridad y Accesibilidad', 'Transparency, Security & Accessibility')}</span>
          </div>
          <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-tight text-[#ECEAE4]">
            {tx(
              'Verificación pública de seguridad en Jugador Libre',
              'Public security & trust verification for Jugador Libre'
            )}
          </h1>
          <p className="text-sm sm:text-base text-[#A0A8A3] max-w-3xl leading-relaxed">
            {tx(
              'Jugadores, familias, cuerpos técnicos y clubes confían sus datos deportivos en nuestra plataforma. En esta página reunimos enlaces directos a auditores externos independientes y nuestras prácticas de seguridad, privacidad y accesibilidad.',
              'Players, families, coaches, and clubs trust us with their sporting profiles. Here you can verify our security posture through independent external auditors and review our privacy and accessibility standards.'
            )}
          </p>
        </header>

        {/* Auditorías externas verificables */}
        <section className="space-y-5">
          <h2 className="jl-display text-xl sm:text-2xl font-bold text-[#ECEAE4]">
            {tx('Auditorías y sellos verificables', 'Verifiable external security audits')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {verificationCards.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.badge}
                  className="bg-[#121715] border border-white/[0.1] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#22C55E]">
                        <Icon className="w-4 h-4" />
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#ECEAE4]">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={card.href}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0E1311] border border-[#22C55E]/40 hover:border-[#22C55E] text-xs font-semibold text-[#ECEAE4] transition-colors"
                    >
                      <span>{card.cta}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#22C55E]" />
                    </a>
                    {card.secondaryHref && card.secondaryCta && (
                      <a
                        href={card.secondaryHref}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0E1311] border border-white/[0.14] hover:border-white/[0.3] text-xs font-semibold text-[#A0A8A3] hover:text-[#ECEAE4] transition-colors"
                      >
                        <span>{card.secondaryCta}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Accesibilidad */}
        <section className="bg-[#121715] border border-white/[0.1] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Accessibility className="w-5 h-5 text-[#22C55E]" />
            <h2 className="jl-display text-xl sm:text-2xl font-bold text-[#ECEAE4]">
              {tx('Compromiso de Accesibilidad (WCAG 2.1 AA)', 'Accessibility Commitment (WCAG 2.1 AA)')}
            </h2>
          </div>

          <ul className="space-y-3">
            {accessibilityChecks.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#D2D8D4]">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="text-xs text-[#A0A8A3] pt-2 border-t border-white/[0.08]">
            {tx(
              '¿Encontraste alguna barrera de accesibilidad o querés reportar un problema de seguridad? Escribinos desde ',
              'Found an accessibility barrier or want to report a security concern? Contact us via '
            )}
            <Link href="/contacto" className="text-[#22C55E] hover:underline font-semibold">
              /contacto
            </Link>
            .
          </p>
        </section>

        {/* Protección de datos y enlaces legales */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <Link
            href="/privacidad"
            className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E]/50 p-5 space-y-1.5 transition-colors"
          >
            <div className="font-bold text-sm text-[#ECEAE4]">
              {tx('Política de Privacidad', 'Privacy Policy')}
            </div>
            <p className="text-[#A0A8A3]">
              {tx(
                'Ley 25.326, Convenio 108+, autorización parental en menores y descarga/baja de cuenta.',
                'Data protection, parental consent for minors, JSON export, and account deletion.'
              )}
            </p>
          </Link>
          <Link
            href="/terminos"
            className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E]/50 p-5 space-y-1.5 transition-colors"
          >
            <div className="font-bold text-sm text-[#ECEAE4]">
              {tx('Términos y Condiciones', 'Terms & Conditions')}
            </div>
            <p className="text-[#A0A8A3]">
              {tx(
                'Reglas de uso, tolerancia cero a pruebas falsas o cobros indebidos a futbolistas.',
                'Platform rules and zero-tolerance policy against fake trials or player fees.'
              )}
            </p>
          </Link>
          <Link
            href="/ayuda"
            className="bg-[#121715] border border-white/[0.1] hover:border-[#22C55E]/50 p-5 space-y-1.5 transition-colors"
          >
            <div className="font-bold text-sm text-[#ECEAE4]">
              {tx('Manual y Ayuda', 'User Guide & Help')}
            </div>
            <p className="text-[#A0A8A3]">
              {tx(
                'Guía paso a paso para jugadores, cuerpo técnico, clubes y verificación institucional.',
                'Step-by-step guide for players, staff, clubs, and institutional verification.'
              )}
            </p>
          </Link>
        </section>
      </div>
    </div>
  );
}
