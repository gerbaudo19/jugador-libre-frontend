'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Play,
  QrCode,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Calendar,
  Ruler,
  Weight,
  Footprints,
  Award,
  Shield,
  Plane,
  Eye,
  Smartphone,
} from 'lucide-react';

export function Hero3DCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -8; // Max 8 deg tilt for smooth feel
    const rY = ((x - centerX) / centerX) * 8;

    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div
      style={{ perspective: '1200px' }}
      className="relative w-full max-w-sm sm:max-w-md mx-auto"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Resplandor dinámico de estadio en verde esmeralda */}
      <div
        className={`absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-emerald-500/30 via-emerald-400/15 to-teal-500/25 blur-2xl transition-opacity duration-500 pointer-events-none ${
          isHovered ? 'opacity-100' : 'opacity-50'
        }`}
        aria-hidden="true"
      />

      {/* Contenedor de la Ficha Técnica / Cromo Deportivo 3D */}
      <div
        ref={cardRef}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: isHovered ? 'transform 0.08s ease-out' : 'transform 0.4s ease-out',
          transformStyle: 'preserve-3d',
        }}
        className="relative rounded-2xl bg-gradient-to-b from-[#0F1D19] via-[#091411] to-[#060B0A] border border-emerald-500/30 p-5 sm:p-6 shadow-[0_25px_60px_rgba(0,0,0,0.85)] text-slate-100 overflow-hidden"
      >
        {/* Marca de agua / textura de fondo sutil */}
        <div
          className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Fila 1: Badges y Botones de Cabecera (Idéntico a DigitalCvCard) */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-emerald-500/15">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs font-bold text-emerald-400">
              Disponible para fichaje
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Verificado
            </span>
            <div className="px-2.5 py-1 rounded-full bg-[#0C1916] border border-emerald-500/25 text-[10px] font-bold text-slate-300 inline-flex items-center gap-1">
              <QrCode className="w-3 h-3 text-emerald-400" />
              <span>QR</span>
            </div>
          </div>
        </div>

        {/* Fila 2: Foto Real, Datos Principales y Posición */}
        <div className="mt-4 flex items-start gap-4">
          {/* Avatar con foto de Lionel Messi y bisel esmeralda */}
          <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden ring-2 ring-emerald-500/30 shadow-lg bg-[#0C1916]">
            <Image
              src="/images/lionel-messi.jpg"
              alt="Lionel Messi"
              width={96}
              height={96}
              className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
              priority
            />
            {/* Tag de Pierna Hábil */}
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-emerald-500 text-[#060B0A] font-black text-[9px] uppercase shadow-sm tracking-wider">
              ZURDO
            </span>
          </div>

          {/* Datos del Jugador */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">Rosario, Santa Fe • Argentina</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight mt-0.5 truncate font-display">
              Lionel Messi
            </h3>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs sm:text-sm font-bold text-emerald-400">
                Extremo Derecho
              </span>
              <span className="text-slate-500 text-xs">•</span>
              <span className="text-xs text-slate-400">
                Mediapunta / Enganche
              </span>
            </div>

            {/* Badges de Estado y Pasaporte */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 inline-flex items-center gap-1">
                <Plane className="w-2.5 h-2.5" />
                Disp. Reubicación
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#060B0A] border border-emerald-500/20 text-[10px] font-bold text-slate-300 inline-flex items-center gap-1">
                <Shield className="w-2.5 h-2.5 text-emerald-400" />
                Pasaporte UE (ESP)
              </span>
            </div>
          </div>
        </div>

        {/* Fila 3: Grilla de Métricas Biométricas Reales (#060B0A) */}
        <div className="mt-4 grid grid-cols-4 gap-2 pt-3 border-t border-emerald-500/10">
          <div className="p-2.5 rounded-xl bg-[#060B0A] border border-emerald-500/15 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Edad</span>
            <span className="text-sm sm:text-base font-black text-white block mt-0.5">37</span>
            <span className="text-[9px] text-slate-500 font-mono">1987</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#060B0A] border border-emerald-500/15 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Altura</span>
            <span className="text-sm sm:text-base font-black text-white block mt-0.5">170 cm</span>
            <span className="text-[9px] text-slate-500 font-mono">1.70 m</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#060B0A] border border-emerald-500/15 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Peso</span>
            <span className="text-sm sm:text-base font-black text-white block mt-0.5">72 kg</span>
            <span className="text-[9px] text-slate-500 font-mono">En forma</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#060B0A] border border-emerald-500/15 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Pase</span>
            <span className="text-sm sm:text-base font-black text-emerald-400 block mt-0.5">Libre</span>
            <span className="text-[9px] text-emerald-500 font-mono">100% Directo</span>
          </div>
        </div>

        {/* Fila 4: Trayectoria y Video Highlights Oficial */}
        <div className="mt-3.5 p-3 rounded-xl bg-black/50 border border-emerald-500/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-[#060B0A] flex items-center justify-center font-bold shadow-md shrink-0">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-white block truncate">
                Highlights 4K & Jugadas
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                Goles, asistencias y regates oficiales
              </span>
            </div>
          </div>

          <div className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
            8x Balón de Oro
          </div>
        </div>

        {/* Fila 5: Footer con CTA hacia el Registro */}
        <div className="mt-3.5 pt-3 border-t border-emerald-500/10 flex items-center justify-between text-xs">
          <span className="text-slate-400 text-[11px]">
            Ficha interactiva en tiempo real
          </span>
          <Link
            href="/registro?role=player"
            className="text-emerald-400 hover:text-emerald-300 font-black inline-flex items-center gap-1 group transition-colors"
          >
            <span>Crear Tu Ficha Gratis</span>
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
