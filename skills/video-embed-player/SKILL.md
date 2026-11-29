---
name: video-embed-player
description: Componentes y lógica frontend para renderizar y reproducir videos de jugadas mediante enlaces externos seguros (YouTube, Vimeo, Drive) a costo cero.
---

# 🎥 Skill: Reproductor de Videos Externos Embebidos (Zero Streaming Cost)

Esta skill define la implementación frontend para reproducir videos de jugadas (*highlights*) de futbolistas sin subir archivos multimedia ni pagar servidores de streaming o almacenamiento de objetos.

## 🎯 Principios de Diseño
1. **Incrustación por Enlace:** El usuario solo provee una URL; el frontend detecta el proveedor (YouTube, Vimeo, Google Drive) y genera un contenedor iframe seguro.
2. **Aspect Ratio Responsivo:** Contenedores con relación de aspecto 16:9 (`aspect-video`) que se adaptan a celulares y computadoras sin desbordar la interfaz.
3. **Seguridad contra XSS:** No usar `dangerouslySetInnerHTML`. Validar y sanear el ID del video antes de inyectarlo en el atributo `src` del iframe.

---

## 🛠️ Lógica de Parseo y Detección de Proveedor

```typescript
export interface ParsedVideo {
  provider: 'youtube' | 'vimeo' | 'drive' | 'unknown';
  embedUrl: string | null;
}

export function parseVideoUrl(url: string): ParsedVideo {
  if (!url) return { provider: 'unknown', embedUrl: null };

  // YouTube (youtube.com/watch?v=ID o youtu.be/ID)
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`
    };
  }

  // Vimeo (vimeo.com/ID)
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/);
  if (vimeoMatch && vimeoMatch[3]) {
    return {
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[3]}`
    };
  }

  // Google Drive (drive.google.com/file/d/ID/view)
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (driveMatch && driveMatch[1]) {
    return {
      provider: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
    };
  }

  return { provider: 'unknown', embedUrl: null };
}
```

---

## 💻 Componente React de Reproducción Segura

```tsx
import React from 'react';
import { parseVideoUrl } from './videoParser';

interface VideoPlayerProps {
  url: string;
  title?: string;
}

export const ExternalHighlightPlayer: React.FC<VideoPlayerProps> = ({ url, title = 'Video de Jugadas' }) => {
  const { provider, embedUrl } = parseVideoUrl(url);

  if (!embedUrl || provider === 'unknown') {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-center text-slate-400">
        <p className="font-semibold text-slate-300">Enlace no reproducible directamente</p>
        <p className="text-sm mt-1 mb-3">Este enlace debe abrirse en una pestaña externa.</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition"
        >
          Ver Video en Fuente Externa ↗
        </a>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl bg-black border border-slate-800 shadow-lg">
      <div className="relative aspect-video w-full">
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="absolute top-0 left-0 w-full h-full border-0"
        />
      </div>
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="capitalize">Fuente: {provider}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-emerald-400 transition"
        >
          Abrir en sitio original ↗
        </a>
      </div>
    </div>
  );
};
```

---

## ✅ Criterios de Rendimiento y Seguridad
- Usa `loading="lazy"` para no degradar el puntaje de Largest Contentful Paint (LCP) al listar múltiples jugadores.
- Usa el dominio `youtube-nocookie.com` para respetar la privacidad y reducir cookies de rastreo de terceros.
- Permite fallback elegante con botón externo cuando el video tiene permisos privados de Google Drive.
