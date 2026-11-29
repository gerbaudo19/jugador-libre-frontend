'use client';

import React from 'react';
import { Trophy, Shield, Zap, Target, Sparkles } from 'lucide-react';

const MARQUEE_ITEMS = [
  { text: 'Pruebas oficiales AFA', icon: Trophy },
  { text: 'Directores técnicos y ayudantes de campo', icon: Shield },
  { text: 'Preparadores físicos', icon: Zap },
  { text: 'Delanteros y extremos', icon: Target },
  { text: 'Entrenadores de arqueros', icon: Shield },
  { text: 'Analistas de video y datos', icon: Sparkles },
  { text: 'Divisiones juveniles y formativas', icon: Trophy },
  { text: 'Kinesiólogos y cuerpo médico', icon: Shield },
  { text: 'Convocatorias en Argentina y la región', icon: Zap },
  { text: 'Contacto directo sin intermediarios', icon: Target },
];

export function SportsMarquee() {
  return (
    <div className="relative w-full overflow-hidden bg-[#07100D] border-y border-emerald-500/15 py-3 select-none">
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#07100D] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#07100D] to-transparent z-10 pointer-events-none" />

      <div className="flex w-max animate-sports-marquee hover:[animation-play-state:paused] items-center gap-8">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.text}-${idx}`}
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-300 whitespace-nowrap group cursor-default"
            >
              <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="group-hover:text-emerald-300 transition-colors">
                {item.text}
              </span>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        @keyframes sportsMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-sports-marquee {
          animation: sportsMarquee 42s linear infinite;
        }
      `}</style>
    </div>
  );
}
