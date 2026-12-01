'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import {
  getAdsenseConfig,
  isAdAllowedOnPathname,
} from '@/lib/adsense';

export type AdSlotFormat = 'in-article' | 'in-feed' | 'horizontal';

export interface AdSlotProps {
  format: AdSlotFormat;
  slotId?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

function resolveDefaultSlot(format: AdSlotFormat): string {
  const { slots } = getAdsenseConfig();
  switch (format) {
    case 'in-article':
      return slots.article;
    case 'in-feed':
      return slots.inFeed;
    case 'horizontal':
      return slots.horizontal;
  }
}

/**
 * Bloque publicitario nativo y discreto de Google AdSense para Jugador Libre.
 * - Retorna `null` si `NEXT_PUBLIC_ADSENSE_CLIENT_ID` o el `slotId` correspondiente no están configurados,
 *   evitando cajas vacías antes de la aprobación oficial de Google AdSense.
 * - Bloquea automáticamente su renderizado en la Home (`/`), fichas QR (`/perfil/*`, `/club/*`) y rutas privadas.
 * - Reserva altura mínima fija (`min-h`) y contención CSS (`contain: layout style`) para garantizar CLS = 0.
 */
export function AdSlot({ format, slotId, className = '' }: AdSlotProps) {
  const pathname = usePathname();
  const { tx } = useLanguage();
  const insRef = useRef<HTMLModElement | null>(null);

  const { clientId } = getAdsenseConfig();
  const resolvedSlotId = (slotId ?? resolveDefaultSlot(format)).trim();
  const isSlotValid = /^\d{6,20}$/.test(resolvedSlotId);
  const isRouteAllowed = isAdAllowedOnPathname(pathname);
  const shouldRender = Boolean(clientId && isSlotValid && isRouteAllowed);

  useEffect(() => {
    if (!shouldRender || typeof window === 'undefined') return;
    const el = insRef.current;
    if (!el) return;

    // Evita doble inicialización en React 18 StrictMode o navegaciones rápidas
    if (el.getAttribute('data-adsbygoogle-status')) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Silencia bloqueadores de anuncios del navegador sin afectar la experiencia
    }
  }, [shouldRender, resolvedSlotId, pathname]);

  if (!shouldRender || !clientId) {
    return null;
  }

  if (format === 'in-feed') {
    return (
      <aside
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid="ad-slot-in-feed"
        className={`bg-[#121715] text-[#ECEAE4] rounded-none p-7 sm:p-8 flex flex-col justify-between min-h-[260px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[11px] font-mono border-b border-white/[0.08] pb-3 text-[#8A948E]">
          <span className="uppercase tracking-[0.12em]">
            {tx('Espacio publicitario', 'Advertisement')}
          </span>
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#8A948E]/80">
            AdSense
          </span>
        </div>

        <div className="my-auto py-4 w-full overflow-hidden min-h-[180px] flex items-center justify-center">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: '180px' }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-format="fluid"
            data-ad-layout-key={
              process.env.NEXT_PUBLIC_ADSENSE_INFEED_LAYOUT_KEY || '-6t+ed+2i-1n-4w'
            }
          />
        </div>
      </aside>
    );
  }

  if (format === 'in-article') {
    return (
      <aside
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid="ad-slot-in-article"
        className={`my-10 bg-[#0E1311] border border-white/[0.09] rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
          <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
            {tx('Espacio publicitario', 'Advertisement')}
          </span>
        </div>
        <div className="w-full overflow-hidden min-h-[250px] flex items-center justify-center">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full text-center"
            style={{ display: 'block', textAlign: 'center', minHeight: '250px' }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-layout="in-article"
            data-ad-format="fluid"
          />
        </div>
      </aside>
    );
  }

  // format === 'horizontal'
  return (
    <aside
      aria-label={tx('Espacio publicitario', 'Advertisement')}
      data-testid="ad-slot-horizontal"
      className={`mt-6 bg-[#121715] border border-white/[0.09] rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
    >
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/[0.06]">
        <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
          {tx('Espacio publicitario', 'Advertisement')}
        </span>
      </div>
      <div className="w-full overflow-hidden min-h-[100px] sm:min-h-[120px] flex items-center justify-center">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: '100px' }}
          data-ad-client={clientId}
          data-ad-slot={resolvedSlotId}
          data-ad-format="horizontal"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
