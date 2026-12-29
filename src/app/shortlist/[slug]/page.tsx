import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ShortlistViewClient } from './ShortlistViewClient';
import { HydratedShortlistPayload } from '../../../lib/api';
import { fetchApiFromServerDetailed } from '../../../lib/server-fetch';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const res = await fetchApiFromServerDetailed<{ data?: HydratedShortlistPayload }>(
    `/shortlists/${encodeURIComponent(params.slug)}`
  );
  const title = res.data?.data?.shortlist?.title
    ? `${res.data.data.shortlist.title} — Carpeta de Scouting`
    : 'Carpeta de Scouting — Jugador Libre';

  return {
    title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function ShortlistPublicPage({
  params,
}: {
  params: { slug: string };
}) {
  const res = await fetchApiFromServerDetailed<{ data?: HydratedShortlistPayload }>(
    `/shortlists/${encodeURIComponent(params.slug)}`
  );

  if (res.status === 'not_found') {
    notFound();
  }

  if (!res.data?.data) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-2">
          <h1 className="jl-display text-xl font-bold">Cargando carpeta de scouting...</h1>
          <p className="text-xs text-[#A0A8A3]">
            El servidor está despertando. Recargá esta página en unos segundos.
          </p>
        </div>
      </div>
    );
  }

  return <ShortlistViewClient data={res.data.data} />;
}
