'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Trophy, Shield, Users, Clock } from 'lucide-react';
import { SoccerBall3DCanvas } from './SoccerBall3DCanvas';
import { Hero3DCard } from './Hero3DCard';

export function HeroSection() {
  return (
    <section className="relative pt-12 pb-20 md:pt-16 md:pb-28 bg-[#060B0A] text-slate-100 overflow-hidden">
      {/* Fondo de reflectores de estadio proyectados */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-emerald-500/20 via-emerald-600/5 to-transparent rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* COLUMNA IZQUIERDA: Tipografía Editorial y Llamados a la Acción (7 columnas) */}
          <div className="lg:col-span-7 text-center lg:text-left">
            {/* Titular Split-Text de Alto Impacto */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.05] font-display">
              El talento no pide permiso.{' '}
              <span className="block mt-1 font-serif italic font-normal text-emerald-400">
                Conectamos con clubes reales.
              </span>
            </h1>

            {/* Subtítulo Minimalista */}
            <p className="mt-6 text-base sm:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              La plataforma donde futbolistas libres, cuerpos técnicos y clubes de 15 países se encuentran de forma 100% directa, con fichas digitales interactivas y sin pagar comisiones.
            </p>

            {/* Botones de Acción con Tamaño Unificado */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0 w-full">
              <Link
                href="/registro?role=player"
                className="w-full h-12 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#060B0A] font-black text-xs sm:text-sm tracking-wide shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.55)] transition-all flex items-center justify-center text-center gap-1.5 group"
              >
                <span>Soy Futbolista</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>

              <Link
                href="/registro?role=staff"
                className="w-full h-12 px-3 rounded-xl bg-[#0C1916] hover:bg-[#10221E] border border-emerald-500/30 hover:border-emerald-400/50 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center text-center"
              >
                <span>Soy Staff / DT</span>
              </Link>

              <Link
                href="/registro?role=scout"
                className="w-full h-12 px-3 rounded-xl bg-[#0C1916] hover:bg-[#10221E] border border-emerald-500/30 hover:border-emerald-400/50 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center text-center"
              >
                <span>Soy Club</span>
              </Link>
            </div>

            {/* Accesos rápidos a directorios */}
            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-400 font-medium">
              <Link href="/empleos" className="hover:text-emerald-400 transition-colors">
                Pruebas Oficiales AFA
              </Link>
              <span className="text-emerald-500/30">•</span>
              <Link href="/jugadores" className="hover:text-emerald-400 transition-colors">
                Fichas de Jugadores
              </Link>
              <span className="text-emerald-500/30">•</span>
              <Link href="/profesionales" className="hover:text-emerald-400 transition-colors">
                Bolsa de Staff Técnico
              </Link>
            </div>

            {/* Métricas del Ecosistema */}
            <div className="mt-12 pt-8 border-t border-emerald-500/15 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto lg:mx-0 text-center lg:text-left">
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white block font-display whitespace-nowrap">100%</span>
                <span className="text-xs text-slate-400 font-medium">Gratuito siempre</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white block font-display whitespace-nowrap">0%</span>
                <span className="text-xs text-slate-400 font-medium">Sin comisiones</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white block font-display whitespace-nowrap">5 Áreas</span>
                <span className="text-xs text-slate-400 font-medium">Staff y Médicos</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white block font-display whitespace-nowrap">2 min</span>
                <span className="text-xs text-slate-400 font-medium">Crear tu ficha</span>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: Elemento 3D Canvas Three.js & Cromo Deportivo Flotante (5 columnas) */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center gap-6 sm:gap-8">
            {/* Balón de Fútbol 3D Interactivo en Tiempo Real con Three.js */}
            <div className="w-full max-w-[260px] sm:max-w-[300px] flex flex-col items-center">
              <SoccerBall3DCanvas />
            </div>

            {/* Cromo Deportivo Flotante con Datos de Scouting y Tilt 3D */}
            <div className="w-full max-w-sm sm:max-w-md">
              <Hero3DCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
