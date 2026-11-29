'use client';

import React from 'react';
import Link from 'next/link';
import { Globe, MapPin, Radio } from 'lucide-react';

const REGIONAL_COUNTRIES = [
  { name: 'Argentina', param: 'Argentina', flag: '🇦🇷' },
  { name: 'Uruguay', param: 'Uruguay', flag: '🇺🇾' },
  { name: 'Brasil', param: 'Brasil', flag: '🇧🇷' },
  { name: 'Chile', param: 'Chile', flag: '🇨🇱' },
  { name: 'Colombia', param: 'Colombia', flag: '🇨🇴' },
  { name: 'Paraguay', param: 'Paraguay', flag: '🇵🇾' },
  { name: 'Bolivia', param: 'Bolivia', flag: '🇧🇴' },
  { name: 'Perú', param: 'Perú', flag: '🇵🇪' },
  { name: 'Ecuador', param: 'Ecuador', flag: '🇪🇨' },
  { name: 'Venezuela', param: 'Venezuela', flag: '🇻🇪' },
  { name: 'México', param: 'México', flag: '🇲🇽' },
  { name: 'Estados Unidos', param: 'Estados Unidos', flag: '🇺🇸' },
  { name: 'España', param: 'España', flag: '🇪🇸' },
  { name: 'Italia', param: 'Italia', flag: '🇮🇹' },
  { name: 'Portugal', param: 'Portugal', flag: '🇵🇹' },
];

export function RegionalRadar() {
  return (
    <section className="py-14 bg-[#07110E] border-y border-emerald-500/15 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          {/* Título y badge de radar */}
          <div className="max-w-md shrink-0">
            
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Explorá por país y región
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Pruebas y captaciones activas en 15 países de Sudamérica y Europa.
            </p>
          </div>

          {/* Píldoras de países */}
          <div className="flex flex-wrap items-center gap-2 max-w-3xl">
            {REGIONAL_COUNTRIES.map((c) => (
              <Link
                key={c.name}
                href={`/empleos?country=${encodeURIComponent(c.param)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1815] border border-emerald-500/20 text-xs font-bold text-slate-300 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 transition-all shadow-xs"
              >
                <span>{c.flag}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
