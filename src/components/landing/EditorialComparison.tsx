'use client';

import React from 'react';
import { Check, X, ShieldAlert, Sparkles } from 'lucide-react';

const COMPARISON_ROWS = [
  {
    feature: 'Costo para deportistas',
    jugadorLibre: '$0 — Totalmente gratuito de por vida',
    traditional: 'Cobro de suscripciones, intermediación o "derechos de prueba"',
  },
  {
    feature: 'Formato de Ficha Técnica',
    jugadorLibre: 'Ficha digital interactiva con QR y videos HD sin peso de archivo',
    traditional: 'Archivos PDF pesados de 20MB que rebotan en los correos',
  },
  {
    feature: 'Contacto con Clubes y DTs',
    jugadorLibre: 'Directo vía WhatsApp 1 a 1 con reclutadores verificados',
    traditional: 'Intermediarios informales o promesas no oficiales',
  },
  {
    feature: 'Cuerpo Técnico y Médicos',
    jugadorLibre: '5 departamentos oficiales (DT, PF, Kinesiología, Videoanálisis)',
    traditional: 'Currículums en papel sin categorización técnica',
  },
  {
    feature: 'Gestión para Instituciones',
    jugadorLibre: 'Panel ATS con filtros por pierna hábil, edad y licencias',
    traditional: 'Cientos de mensajes caóticos en grupos de chat',
  },
  {
    feature: 'Veracidad de Convocatorias',
    jugadorLibre: '100% verificadas con enlaces profundos oficiales de clubes',
    traditional: 'Publicaciones dudosas o estafas en redes sociales',
  },
];

export function EditorialComparison() {
  return (
    <section className="py-20 md:py-28 bg-[#060B0A] text-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera */}
        <div className="text-center max-w-3xl mx-auto mb-14 md:mb-16">
          

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.08] font-display">
            Jugador Libre frente a los{' '}
            <span className="font-serif italic font-normal text-emerald-400">
              métodos tradicionales.
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Comparamos la gestión digital moderna con los canales informales habituales.
          </p>
        </div>

        {/* Tabla Editorial */}
        <div className="rounded-3xl border border-emerald-500/20 bg-[#0A1412] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-emerald-500/15 bg-[#0D1A17] text-slate-200">
                  <th className="py-4 px-5 sm:px-6 font-bold">Parámetro</th>
                  <th className="py-4 px-5 sm:px-6 font-black text-emerald-400 bg-emerald-950/40 border-x border-emerald-500/20">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>JUGADOR LIBRE</span>
                    </div>
                  </th>
                  <th className="py-4 px-5 sm:px-6 font-bold text-slate-400">
                    Métodos Tradicionales
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {COMPARISON_ROWS.map((row, i) => (
                  <tr key={i} className="hover:bg-emerald-950/20 transition-colors">
                    <td className="py-4 px-5 sm:px-6 font-bold text-white whitespace-nowrap sm:whitespace-normal">
                      {row.feature}
                    </td>

                    <td className="py-4 px-5 sm:px-6 font-extrabold text-emerald-300 bg-emerald-950/20 border-x border-emerald-500/15">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{row.jugadorLibre}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5 sm:px-6 text-slate-400">
                      <div className="flex items-start gap-2">
                        <X className="w-4 h-4 text-rose-500/80 shrink-0 mt-0.5" />
                        <span>{row.traditional}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
