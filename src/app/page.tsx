import React from 'react';
import { Metadata } from 'next';
import { safeJsonLd } from '../lib/json-ld';
import { SmoothScrollProvider } from '../components/landing/SmoothScrollProvider';
import { MaradonaScrollytelling } from '../components/landing/MaradonaScrollytelling';
import { NarrativeManifesto } from '../components/landing/NarrativeManifesto';
import { EditorialPitchGallery } from '../components/landing/EditorialPitchGallery';
import { PlatformPillarsStory } from '../components/landing/PlatformPillarsStory';
import { EditorialIndexAndFaq } from '../components/landing/EditorialIndexAndFaq';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../i18n/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = getServerLocale();
  const alternates = buildLanguageAlternates('/', locale);
  const title = pickLocalized(locale, {
    es: 'Jugador Libre | Futbolistas Libres, Pase Libre y Pruebas',
    en: 'Jugador Libre | Free Agent Footballers, Trials & Scouting',
  });
  const description = pickLocalized(locale, {
    es: 'Fichas técnicas digitales con video para futbolistas libres y staff. Postulate gratis a pruebas oficiales y convocatorias de clubes de fútbol verificados.',
    en: 'Digital football profiles with highlight videos for free-agent players and coaching staff. Apply for free to official club trials and verified scouting openings.',
  });

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Jugador Libre',
      locale: getOgLocale(locale),
      type: 'website',
    },
  };
}

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '¿Tiene algún costo crear la ficha o postularse a una convocatoria?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Jugador Libre es completamente gratuito tanto para futbolistas y profesionales de cuerpo técnico como para los clubes e instituciones que publican búsquedas. No cobramos comisiones ni porcentajes sobre contratos.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Cómo obtiene un club el sello de institución verificada?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Cada club que se registra atraviesa una revisión manual realizada por nuestro equipo para validar su existencia real, sede deportiva y vínculo del responsable de captación antes de habilitar sus ofertas directas.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Qué diferencia hay entre pruebas abiertas y ofertas directas de clubes?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Las ofertas directas pertenecen a clubes registrados y auditados dentro de Jugador Libre, donde te postulás con un clic usando tu ficha. Las convocatorias abiertas difundidas por instituciones enlazan siempre a su publicación oficial verificada.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Quiénes pueden sumarse en el padrón de profesionales y staff?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Directores técnicos, ayudantes de campo, preparadores físicos, entrenadores de arqueros, médicos, kinesiólogos, nutricionistas, psicólogos deportivos, utileros, cancheros, ojeadores y videoanalistas.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Cómo me contacta un club si le interesa mi perfil?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Desde su panel de candidatos, la institución verificada accede a tu ficha completa y abre comunicación directa con vos por WhatsApp o correo electrónico, sin intermediarios.',
      },
    },
  ],
};

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="jl-editorial flex-1 flex flex-col w-full bg-[#0A0D0C] text-[#F3F0E8] selection:bg-[#22C55E] selection:text-[#0A0D0C]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(FAQ_JSON_LD) }}
        />

        {/* CAPÍTULO I: Escena Sticky 300svh — Maradona 1986 en paneo continuo (arriba → medio → abajo) */}
        <MaradonaScrollytelling />

        {/* CAPÍTULO II: Manifiesto en Papel Cal (#F3F0E8) con declaración Ink-Fill y cifras reales */}
        <NarrativeManifesto />

        {/* CAPÍTULO III: Galería Documental Asimétrica (Ficha, Pruebas, Dirección Técnica, Videoanálisis, Utilería y Cancheros) */}
        <EditorialPitchGallery />

        {/* CAPÍTULO IV: Escena Fija 7/5 (Held Picture, Passing Chapters — Futbolistas, Clubes y Staff) */}
        <PlatformPillarsStory />

        {/* CAPÍTULOS V y VI: Tabla Comparativa de Archivo, Índice Regional, FAQ Indentado y Wordmark Monumental */}
        <EditorialIndexAndFaq />
      </div>
    </SmoothScrollProvider>
  );
}
