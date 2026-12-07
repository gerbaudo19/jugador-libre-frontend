'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function RedirectToPanelTab() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = new URLSearchParams(searchParams.toString());
    qs.set('tab', 'panel');
    router.replace(`/publicitar?${qs.toString()}`);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs text-[#8A948E]">
      Abriendo tu panel publicitario...
    </div>
  );
}

export default function PublicitarPanelRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs text-[#8A948E]">
          Cargando...
        </div>
      }
    >
      <RedirectToPanelTab />
    </Suspense>
  );
}
