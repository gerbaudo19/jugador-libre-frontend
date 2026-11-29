'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: '¿Tiene algún costo registrarse o postularse a una prueba?',
    a: 'No. Jugador Libre es 100% gratuito tanto para futbolistas y profesionales de staff que crean su ficha técnica como para clubes y reclutadores que buscan talento deportivo. La plataforma e infraestructura se mantienen mediante donaciones comunitarias voluntarias.',
  },
  {
    q: '¿Quiénes pueden registrarse en el área de Staff Profesional?',
    a: 'Cualquier profesional del fútbol distribuido en 5 departamentos: Cuerpo Técnico (DTs, Preparadores Físicos, Entrenadores de Arqueros), Cuerpo Médico (Kinesiólogos, Médicos, Nutricionistas, Psicólogos), Logística & Campo (Utileros, Cancheros), Scouting & Datos (Analistas de Video, Ojeadores) y Admin & Comunicación.',
  },
  {
    q: '¿Cómo contactan los clubes a los postulantes?',
    a: 'A través de su panel institucional de candidatos en filas y columnas. Los clubes verificados pueden revisar el perfil completo y abrir una conversación directa por WhatsApp o correo sin intermediarios ni comisiones.',
  },
  {
    q: '¿Por qué no se utilizan archivos PDF o currículums estáticos?',
    a: 'Porque los archivos estáticos no se pueden filtrar y quedan desactualizados rápidamente. En Jugador Libre la ficha digital estructurada permite a los clubes filtrar por pierna hábil, altura, edad, licencias oficiales y software dominado en segundos.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // Primera abierta por defecto

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="space-y-3.5 max-w-3xl mx-auto">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="rounded-2xl bg-[#091311] border border-emerald-500/20 overflow-hidden transition-all duration-200 shadow-sm"
          >
            <button
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="w-full py-4 px-5 sm:px-6 flex items-center justify-between gap-4 text-left font-bold text-white text-sm sm:text-base hover:text-emerald-300 transition-colors cursor-pointer select-none"
            >
              <span className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item.q}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-emerald-400 shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-emerald-500/10">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
