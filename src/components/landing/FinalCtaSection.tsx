'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Trophy, ShieldCheck } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section className="relative py-24 md:py-32 bg-[#060B0A] text-slate-100 overflow-hidden text-center">
      {/* Reflector colosal central de estadio */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        

        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] font-display">
          Tu carrera no se define por quién conocés, sino por lo que mostrás{' '}
          <span className="font-serif italic font-normal text-emerald-400">
            en la cancha.
          </span>
        </h2>

        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Creá tu ficha digital gratuita en 2 minutos. Conectate directo con clubes de Primera División, ascenso y academias de todo el país.
        </p>

        {/* Botones de Acción Inmediata con Tamaño Unificado */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-2xl mx-auto w-full">
          <Link
            href="/registro?role=player"
            className="w-full h-14 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#060B0A] font-black text-xs sm:text-sm tracking-wide shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:shadow-[0_0_40px_rgba(16,185,129,0.6)] transition-all flex items-center justify-center text-center gap-1.5 whitespace-nowrap group"
          >
            <span>Crear Ficha de Jugador</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>

          <Link
            href="/registro?role=staff"
            className="w-full h-14 px-4 rounded-xl bg-[#0B1714] hover:bg-[#0E201B] border border-emerald-500/30 hover:border-emerald-400/50 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center text-center whitespace-nowrap"
          >
            <span>Soy Staff / DT</span>
          </Link>

          <Link
            href="/registro?role=scout"
            className="w-full h-14 px-4 rounded-xl bg-[#0B1714] hover:bg-[#0E201B] border border-emerald-500/30 hover:border-emerald-400/50 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center text-center whitespace-nowrap"
          >
            <span>Soy Club</span>
          </Link>
        </div>

        {/* Contacto Directo WhatsApp para Instituciones */}
        <div className="mt-12 pt-8 border-t border-emerald-500/15 flex flex-col sm:flex-row items-center justify-center gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span>+100 Futbolistas y Pruebas Activas</span>
          </div>

          <span className="hidden sm:inline text-emerald-500/30">•</span>

          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Gratuito y Libre de Comisiones</span>
          </div>
        </div>
      </div>
    </section>
  );
}
