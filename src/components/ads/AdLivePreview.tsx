'use client';

import React, { useState } from 'react';
import { AdPlacementTier, AdTargetSection } from '@/lib/api';
import { Monitor, Smartphone, Sparkles } from 'lucide-react';

export interface AdLivePreviewProps {
  placementTier: AdPlacementTier;
  targetSection: AdTargetSection;
  advertiserName: string;
  adTitle: string;
  adDescription: string;
  adCtaLabel: string;
  desktopImageUrl?: string | null;
  mobileImageUrl?: string | null;
}

const SECTION_CONTEXT_SAMPLES: Record<
  AdTargetSection,
  { badge: string; sampleTop: string; sampleBottom: string }
> = {
  empleos: {
    badge: 'Convocatorias y Pruebas',
    sampleTop: 'Prueba abierta juveniles Cat. 2008/2010 · Buenos Aires',
    sampleBottom: 'Búsqueda de Arquero y Marcador Central · Córdoba',
  },
  jugadores: {
    badge: 'Directorio de Futbolistas',
    sampleTop: 'Matías Gómez · Extremo Derecho · 19 años · Libre',
    sampleBottom: 'Lucas Fernández · Volante Central · 21 años · Video HD',
  },
  profesionales: {
    badge: 'Cuerpo Técnico y Staff',
    sampleTop: 'Lic. Martín Sosa · Preparador Físico · Licencia AFA',
    sampleBottom: 'Diego Ruiz · Analista de Video Táctico · Primera Nacional',
  },
  articulos: {
    badge: 'Editorial y Guías',
    sampleTop: 'Cómo prepararse física y mentalmente para una prueba en club',
    sampleBottom: 'Qué miran los captadores en los primeros 15 minutos de práctica',
  },
  all: {
    badge: 'Las 4 Secciones de Jugador Libre',
    sampleTop: 'Convocatorias · Futbolistas · Cuerpo Técnico · Editorial',
    sampleBottom: 'Visibilidad rotativa continua en todo el ecosistema deportivo',
  },
};

export function AdLivePreview({
  placementTier,
  targetSection,
  advertiserName,
  adTitle,
  adDescription,
  adCtaLabel,
  desktopImageUrl,
  mobileImageUrl,
}: AdLivePreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const ctx = SECTION_CONTEXT_SAMPLES[targetSection] || SECTION_CONTEXT_SAMPLES.all;

  const displayBrand = advertiserName.trim() || 'Tu Marca Deportiva';
  const displayTitle = adTitle.trim() || 'Indumentaria, botines o academia oficial';
  const displayDesc =
    adDescription.trim() ||
    'Promocioná tu producto o servicio directo ante miles de futbolistas, familias y clubes en búsqueda activa.';
  const displayCta = adCtaLabel.trim() || 'Conocer propuesta';

  return (
    <div className="bg-[#0E1311] border border-white/[0.12] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#22C55E]" />
          <div>
            <h3 className="text-sm font-bold text-[#ECEAE4]">Simulador en vivo de tu anuncio</h3>
            <p className="text-[11px] text-[#8A948E]">
              Así lo verán los usuarios dentro de <strong>{ctx.badge}</strong>
            </p>
          </div>
        </div>

        <div className="inline-flex border border-white/[0.14] bg-[#0A0D0C]">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewport === 'desktop'
                ? 'bg-[#22C55E] text-[#0A0D0C]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" /> Escritorio
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewport === 'mobile'
                ? 'bg-[#22C55E] text-[#0A0D0C]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Celular
          </button>
        </div>
      </div>

      {/* Marco del navegador / teléfono simulado */}
      <div
        className={`mx-auto transition-all border border-white/[0.12] bg-[#0A0D0C] p-3 sm:p-4 space-y-3 ${
          viewport === 'mobile' ? 'max-w-[356px]' : 'w-full'
        }`}
      >
        {/* Barra falsa superior del sitio */}
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#121715] border border-white/[0.06] text-[10px] text-[#6D7671]">
          <span className="font-semibold text-[#ECEAE4]">jugadorlibre.com</span>
          <span>{ctx.badge}</span>
        </div>

        {placementTier === 'banner_premium' ? (
          <>
            {/* Banner Superior */}
            <div className="bg-[#121715] border border-[#22C55E]/50 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-[#8A948E]">
                <span>Patrocinado · {displayBrand}</span>
                <span className="text-[#22C55E] font-semibold">Cabecera superior</span>
              </div>
              {viewport === 'desktop' ? (
                desktopImageUrl ? (
                  <img
                    src={desktopImageUrl}
                    alt={displayTitle}
                    className="w-full max-w-[728px] h-[90px] object-cover mx-auto border border-white/[0.1]"
                  />
                ) : (
                  <div className="w-full max-w-[728px] h-[90px] mx-auto bg-gradient-to-r from-[#16221C] via-[#121A16] to-[#16221C] border border-dashed border-[#22C55E]/40 px-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#ECEAE4] truncate">{displayTitle}</div>
                      <div className="text-[11px] text-[#A0A8A3] truncate">{displayDesc}</div>
                    </div>
                    <span className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] text-[11px] font-bold shrink-0">
                      {displayCta}
                    </span>
                  </div>
                )
              ) : mobileImageUrl || desktopImageUrl ? (
                <img
                  src={mobileImageUrl || desktopImageUrl || ''}
                  alt={displayTitle}
                  className="w-full max-w-[320px] h-[100px] object-cover mx-auto border border-white/[0.1]"
                />
              ) : (
                <div className="w-full max-w-[320px] h-[100px] mx-auto bg-gradient-to-r from-[#16221C] to-[#121715] border border-dashed border-[#22C55E]/40 p-3 flex flex-col justify-between">
                  <div className="text-xs font-bold text-[#ECEAE4] line-clamp-1">{displayTitle}</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#A0A8A3] truncate">320 × 100 px</span>
                    <span className="px-2.5 py-1 bg-[#22C55E] text-[#0A0D0C] text-[10px] font-bold">
                      {displayCta}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Contenido intermedio simulado */}
            <div className="space-y-2 opacity-55">
              <div className="p-2.5 bg-[#121715] border border-white/[0.06] text-[11px] text-[#A0A8A3]">
                {ctx.sampleTop}
              </div>
              <div className="p-2.5 bg-[#121715] border border-white/[0.06] text-[11px] text-[#A0A8A3]">
                {ctx.sampleBottom}
              </div>
            </div>

            {/* Réplica automática en el Pie */}
            <div className="bg-[#121715] border border-[#22C55E]/35 p-2 flex items-center justify-between text-[10px] text-[#A0A8A3]">
              <span>+ Incluye aparición simultánea en el Pie de Página</span>
              <span className="text-[#22C55E] font-semibold">2 ubicaciones × 1 precio</span>
            </div>
          </>
        ) : (
          <>
            {/* Ficha superior simulada */}
            <div className="p-2.5 bg-[#121715] border border-white/[0.06] text-[11px] text-[#8A948E] opacity-60">
              Result. #6 · {ctx.sampleTop}
            </div>

            {/* Tarjeta Nativa 300x250 */}
            <div className="bg-[#121715] border border-[#22C55E]/60 p-4 space-y-3">
              <div className="flex items-center justify-between text-[10px] text-[#8A948E] border-b border-white/[0.08] pb-2">
                <span>Patrocinado · {displayBrand}</span>
                <span className="text-[#22C55E] font-semibold">Intercalado cada 6</span>
              </div>

              <div
                className={`flex gap-4 ${
                  viewport === 'mobile' ? 'flex-col items-center' : 'flex-col sm:flex-row items-center'
                }`}
              >
                {desktopImageUrl ? (
                  <img
                    src={desktopImageUrl}
                    alt={displayTitle}
                    className="w-[240px] h-[200px] object-cover border border-white/[0.1] shrink-0"
                  />
                ) : (
                  <div className="w-[240px] h-[200px] bg-gradient-to-br from-[#16221C] to-[#0E1311] border border-dashed border-[#22C55E]/40 flex flex-col items-center justify-center text-center p-3 shrink-0">
                    <span className="text-xs font-bold text-[#22C55E]">300 × 250 px</span>
                    <span className="text-[11px] text-[#8A948E] mt-1">
                      Tu imagen promocional se verá en este recuadro
                    </span>
                  </div>
                )}

                <div className="space-y-2 flex-1 text-left">
                  <h4 className="text-sm font-bold text-[#ECEAE4]">{displayTitle}</h4>
                  <p className="text-xs text-[#A0A8A3] leading-relaxed">{displayDesc}</p>
                  <span className="inline-block px-3.5 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold">
                    {displayCta}
                  </span>
                </div>
              </div>
            </div>

            {/* Ficha inferior simulada */}
            <div className="p-2.5 bg-[#121715] border border-white/[0.06] text-[11px] text-[#8A948E] opacity-60">
              Result. #7 · {ctx.sampleBottom}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
