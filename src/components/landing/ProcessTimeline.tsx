'use client';

import React from 'react';
import { UserCheck, Search, MessageSquareCode } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Creá tu Ficha Digital',
    desc: 'Cargá tu posición, pierna hábil, biometría y los enlaces a tus videos de YouTube o Google Drive. Sin pagar nada y en menos de 2 minutos.',
    icon: UserCheck,
    tag: 'REGISTRO RÁPIDO',
  },
  {
    num: '02',
    title: 'Scouting & Filtrado',
    desc: 'Los reclutadores y clubes oficiales aplican filtros directos: buscan delanteros zurdos cat. 2005 o preparadores físicos con licencia CONMEBOL.',
    icon: Search,
    tag: 'MATCH PRECISO',
  },
  {
    num: '03',
    title: 'Conexión 1 a 1 Directa',
    desc: 'El club te contacta directamente por WhatsApp o correo para coordinar la prueba presencial o la incorporación al cuerpo técnico. Sin intermediarios.',
    icon: MessageSquareCode,
    tag: 'WHATSAPP DIRECTO',
  },
];

export function ProcessTimeline() {
  return (
    <section className="py-20 md:py-28 bg-[#091210] border-y border-emerald-500/15 text-slate-100 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.08] font-display">
            Cómo llegar a una prueba oficial{' '}
            <span className="font-serif italic font-normal text-emerald-400">
              en 3 pasos.
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Sin formularios interminables, sin pagar representantes y sin promesas vacías.
          </p>
        </div>

        {/* Los 3 pasos con numeración gigante */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative rounded-3xl bg-gradient-to-b from-[#0E1A17] to-[#07100D] border border-emerald-500/20 p-8 flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 group shadow-md"
              >
                {/* Número Colosal en Fondo */}
                <span
                  className="absolute top-4 right-6 text-7xl sm:text-8xl font-black font-mono text-emerald-500/10 group-hover:text-emerald-500/20 transition-colors select-none pointer-events-none"
                  aria-hidden="true"
                >
                  {step.num}
                </span>

                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6" />
                  </div>

                  

                  <h3 className="mt-2 text-xl sm:text-2xl font-black text-white tracking-tight">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-slate-400 text-sm leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
