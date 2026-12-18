'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ShieldCheck, Users, Globe2, BookOpen, HeartHandshake, ArrowRight } from 'lucide-react';

export function NosotrosClientView() {
  const { tx } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="jl-wrap max-w-5xl mx-auto px-4 sm:px-8 pt-12 pb-10 space-y-4">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#22C55E] block">
            {tx('Identidad Institucional · Transparencia', 'Institutional Identity · Transparency')}
          </span>
          <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx(
              'Sobre Jugador Libre: scouting abierto, gratuito y verificado.',
              'About Jugador Libre: open, free, and verified football scouting.'
            )}
          </h1>
          <p className="text-base sm:text-lg text-[#A0A8A3] max-w-3xl leading-relaxed">
            {tx(
              'Jugador Libre nació con una misión concreta: democratizar el acceso a pruebas de fútbol, ofertas directas de clubes y oportunidades laborales para cuerpos técnicos en toda Iberoamérica, eliminando intermediarios pagos y desinformación.',
              'Jugador Libre was built with a clear mission: democratizing access to open football trials, direct club offers, and coaching staff careers across Latin America, Spain, and the US—with zero paywalls or paid middlemen.'
            )}
          </p>
        </div>
      </header>

      <main className="jl-wrap max-w-5xl mx-auto px-4 sm:px-8 py-12 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#121715] border border-white/[0.09] p-7 space-y-3">
            <div className="flex items-center gap-2.5 text-[#22C55E] font-semibold text-sm">
              <Users className="w-4 h-4" />
              <span>{tx('100% Gratuito para Futbolistas y Staff', '100% Free for Players & Coaching Staff')}</span>
            </div>
            <p className="text-sm text-[#D2D8D4] leading-relaxed">
              {tx(
                'Ningún jugador masculino, jugadora de fútbol femenino, director técnico, preparador físico o kinesiólogo paga por registrarse, armar su ficha técnica digital con código QR ni postularse a convocatorias.',
                'No male or women’s football player, head coach, fitness specialist, or physio ever pays to register, build their QR digital sports CV, or apply to verified club listings.'
              )}
            </p>
          </div>

          <div className="bg-[#121715] border border-white/[0.09] p-7 space-y-3">
            <div className="flex items-center gap-2.5 text-[#22C55E] font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>{tx('Verificación Manual de Clubes y Pruebas', 'Manual Club & Trial Verification')}</span>
            </div>
            <p className="text-sm text-[#D2D8D4] leading-relaxed">
              {tx(
                'Revisamos manualmente cada institución que solicita su membrete verificado y auditamos reportes de la comunidad para prevenir estafas, cobros indebidos o convocatorias falsas.',
                'We manually review every club requesting verified institutional letterhead and audit community reports to prevent fake trials, improper fees, and scams.'
              )}
            </p>
          </div>

          <div className="bg-[#121715] border border-white/[0.09] p-7 space-y-3">
            <div className="flex items-center gap-2.5 text-[#22C55E] font-semibold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>{tx('Criterio Editorial y Protección de Menores', 'Editorial Standards & Youth Protection')}</span>
            </div>
            <p className="text-sm text-[#D2D8D4] leading-relaxed">
              {tx(
                'Nuestras guías editoriales se redactan con foco práctico para futbolistas, familias y entrenadores. En perfiles menores de 18 años ocultamos datos de contacto directo y exigimos autorización parental conforme a la Ley 25.326.',
                'Our editorial guides are written with practical focus for players, families, and coaches. Profiles under 18 protect direct contact details and require parental consent.'
              )}
            </p>
          </div>

          <div className="bg-[#121715] border border-white/[0.09] p-7 space-y-3">
            <div className="flex items-center gap-2.5 text-[#22C55E] font-semibold text-sm">
              <HeartHandshake className="w-4 h-4" />
              <span>{tx('Modelo Sostenible y Transparente', 'Sustainable & Transparent Model')}</span>
            </div>
            <p className="text-sm text-[#D2D8D4] leading-relaxed">
              {tx(
                'Sostenemos los servidores y el desarrollo continuo mediante publicidad no invasiva en secciones de lectura/exploración y aportes voluntarios de la comunidad, manteniendo limpias las fichas QR personales.',
                'We fund hosting and ongoing development through non-intrusive advertising on reading/discovery pages and voluntary community support, keeping personal QR profiles ad-free.'
              )}
            </p>
          </div>
        </section>

        <section className="bg-[#121715] border border-white/[0.09] p-7 sm:p-10 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[#22C55E]">
            <Globe2 className="w-4 h-4" />
            <span>{tx('Alcance Internacional', 'International Reach')}</span>
          </div>
          <h2 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4]">
            {tx(
              'Conectamos talento de Argentina, México, España y toda Sudamérica.',
              'Connecting football talent across Argentina, Mexico, Spain, and South America.'
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#A0A8A3] leading-relaxed max-w-3xl">
            {tx(
              'Cada ficha pública está disponible automáticamente en español e inglés, con directorios separados para Fútbol Masculino (/jugadores), Fútbol Femenino (/jugadoras) y Cuerpo Técnico (/profesionales).',
              'Every public profile is automatically available in Spanish and English, with dedicated directories for Men’s Football (/jugadores), Women’s Football (/jugadoras), and Coaching Staff (/profesionales).'
            )}
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <Link
              href="/empleos"
              className="px-5 py-2.5 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-2 transition-colors"
            >
              <span>{tx('Explorar convocatorias', 'Browse trials & jobs')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contacto"
              className="px-5 py-2.5 border border-white/[0.18] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
            >
              <span>{tx('Contactar al equipo', 'Contact our team')}</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
