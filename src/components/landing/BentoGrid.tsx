'use client';

import React from 'react';
import Link from 'next/link';
import {
  User,
  Briefcase,
  Building,
  ArrowRight,
  CheckCircle,
  Video,
  ShieldCheck,
  Smartphone,
  BadgeDollarSign,
  Trophy,
  Globe2,
} from 'lucide-react';

export function BentoGrid() {
  return (
    <section className="py-20 md:py-28 bg-[#060B0A] text-slate-100 relative overflow-hidden">
      {/* Luces de fondo sutiles */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Cabecera Principal */}
        <div className="max-w-3xl mb-14 md:mb-16">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] font-display">
            Todo lo que necesitás para dar el salto,{' '}
            <span className="font-serif italic font-normal text-emerald-400">
              en un solo lugar.
            </span>
          </h2>

          <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
            Eliminamos intermediarios, currículums en papel y números falsos. Conectamos los tres engranajes fundamentales del fútbol real con tecnología estructurada.
          </p>
        </div>

        {/* 3 Tarjetas de Roles Simétricas (Mismo ancho y misma altura en escritorio) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 1. FUTBOLISTAS */}
          <div className="rounded-3xl bg-gradient-to-b from-[#0C1715] to-[#070E0C] border border-emerald-500/20 p-7 sm:p-8 flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 group shadow-lg h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>

              <h3 className="mt-6 text-2xl font-black text-white tracking-tight">
                Futbolistas Libres
              </h3>

              <p className="mt-3 text-slate-400 text-sm leading-relaxed">
                Tu ficha técnica digital reúne tu biometría exacta, pierna hábil, historial competitivo y clips de video en YouTube o Google Drive sin límites de almacenamiento.
              </p>

              <div className="mt-6 space-y-2.5 pt-6 border-t border-emerald-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Código QR único para pruebas</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <Video className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Videos de jugadas sin costo</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Postulación directa en 1 clic</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-emerald-500/10 flex items-center justify-between">
              <Link
                href="/registro?role=player"
                className="inline-flex items-center gap-2 text-sm font-black text-emerald-400 hover:text-emerald-300 transition-colors group-hover:translate-x-1 duration-200"
              >
                <span>Crear Ficha de Jugador</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/jugadores"
                className="text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
              >
                Ver directorio &rarr;
              </Link>
            </div>
          </div>

          {/* 2. STAFF TÉCNICO & MÉDICO */}
          <div className="rounded-3xl bg-gradient-to-b from-[#0C1715] to-[#070E0C] border border-emerald-500/20 p-7 sm:p-8 flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 group shadow-lg h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>

              <h3 className="mt-6 text-2xl font-black text-white tracking-tight">
                Staff Técnico & Médico
              </h3>

              <p className="mt-3 text-slate-400 text-sm leading-relaxed">
                Bolsa de trabajo dedicada a profesionales del fútbol con categorización formal en 5 departamentos técnicos oficiales.
              </p>

              <div className="mt-6 space-y-2.5 pt-6 border-t border-emerald-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Cuerpo Técnico: DT, PF y Entrenador de Arqueros</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Cuerpo Médico: Kinesiología y Nutrición</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Scouting & Datos: Videoanalistas y Ojeadores</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-emerald-500/10 flex items-center justify-between">
              <Link
                href="/registro?role=staff"
                className="inline-flex items-center gap-2 text-sm font-black text-emerald-400 hover:text-emerald-300 transition-colors group-hover:translate-x-1 duration-200"
              >
                <span>Crear Perfil de Staff</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/profesionales"
                className="text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
              >
                Ver staff &rarr;
              </Link>
            </div>
          </div>

          {/* 3. CLUBES & RECLUTADORES */}
          <div className="rounded-3xl bg-gradient-to-b from-[#0C1715] to-[#070E0C] border border-emerald-500/20 p-7 sm:p-8 flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 group shadow-lg h-full">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Building className="w-6 h-6" />
              </div>

              <h3 className="mt-6 text-2xl font-black text-white tracking-tight">
                Clubes & Reclutadores
              </h3>

              <p className="mt-3 text-slate-400 text-sm leading-relaxed">
                Publicá convocatorias oficiales y gestioná postulantes en una tabla tipo ATS con filtros inmediatos por posición, edad y pierna hábil.
              </p>

              <div className="mt-6 space-y-2.5 pt-6 border-t border-emerald-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Publicación directa de pruebas y búsquedas</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Panel con filtros de biometría y licencias</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Contacto directo vía WhatsApp 1 a 1</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-emerald-500/10 flex items-center justify-between">
              <Link
                href="/registro?role=scout"
                className="inline-flex items-center gap-2 text-sm font-black text-emerald-400 hover:text-emerald-300 transition-colors group-hover:translate-x-1 duration-200"
              >
                <span>Registrar Institución</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Módulo Horizontal Simétrico de Métricas & Compromiso */}
        <div className="mt-8 rounded-3xl bg-gradient-to-r from-[#0C1715] via-[#081210] to-[#0C1715] border border-emerald-500/20 p-7 sm:p-9 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-4">
                <BadgeDollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                El Compromiso de Jugador Libre
              </h3>
              <p className="mt-2 text-slate-400 text-sm leading-relaxed">
                Infraestructura transparente para conectar el fútbol real sin cobros abusivos ni comisiones de pase.
              </p>
              <div className="mt-4">
                <Link
                  href="/empleos"
                  className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span>Explorar convocatorias oficiales</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-[#060B0A]/80 border border-emerald-500/15 flex flex-col justify-center">
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 block font-display whitespace-nowrap">$0</span>
                <span className="text-xs text-slate-300 font-medium mt-1">Gratuito</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#060B0A]/80 border border-emerald-500/15 flex flex-col justify-center">
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 block font-display whitespace-nowrap">0%</span>
                <span className="text-xs text-slate-300 font-medium mt-1">Comisiones</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#060B0A]/80 border border-emerald-500/15 flex flex-col justify-center">
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 block font-display whitespace-nowrap">+100</span>
                <span className="text-xs text-slate-300 font-medium mt-1">Fichas activas</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#060B0A]/80 border border-emerald-500/15 flex flex-col justify-center">
                <span className="text-2xl sm:text-3xl font-black text-emerald-400 block font-display whitespace-nowrap">15</span>
                <span className="text-xs text-slate-300 font-medium mt-1">Países</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
