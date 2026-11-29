---
name: social-sharing-ui
description: Componentes y utilidades frontend para compartir perfiles de futbolistas y ofertas de empleo en redes sociales (WhatsApp, Instagram, X, Facebook) con viralidad a costo cero.
---

# 📲 Skill: Compartir en Redes Sociales (Viral UI Flow)

Esta skill define la implementación frontend para permitir que tanto **jugadores** (compartiendo su ficha técnica) como **clubes/agentes** (difundiendo convocatorias) puedan viralizar sus contenidos en redes sociales sin costos de publicidad ni infraestructura.

## 🎯 Principios de Diseño
1. **API Nativa Primero (`navigator.share`):** En teléfonos celulares, abrir la hoja de compartir nativa del sistema operativo para compartir directo en WhatsApp, Instagram Stories, Telegram, etc.
2. **Modal de Redes en Escritorio:** Si la API nativa no está soportada, desplegar un menú con accesos directos optimizados y enlaces con parámetros `text` y `url`.
3. **Copiado Rápido con Feedback:** Botón de un toque para copiar enlace con confirmación visual (*Toast* o cambio de ícono a checkmark verde).

---

## 🛠️ Tipos y Generador de Textos de Compartir

```typescript
export interface ShareContent {
  title: string;
  text: string;
  url: string;
  type: 'player_profile' | 'job_offer';
}

export function buildShareData(content: ShareContent) {
  return {
    title: content.title,
    text: content.text,
    url: content.url,
  };
}
```

---

## 💻 Componente React de Compartir

```tsx
import React, { useState } from 'react';

interface ShareButtonProps {
  title: string;
  text: string;
  url: string;
  buttonLabel?: string;
}

export const SocialShareModal: React.FC<ShareButtonProps> = ({
  title,
  text,
  url,
  buttonLabel = 'Compartir'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShareClick = async () => {
    // 1. Intentar Web Share API nativa (Móviles)
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        // El usuario canceló o falló; continuar al fallback modal
      }
    }
    // 2. Abrir modal si no hay soporte o falló
    setIsOpen(true);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar al portapapeles', err);
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${text}\n\n`);

  return (
    <>
      <button
        onClick={handleShareClick}
        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition shadow-sm active:scale-95"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
        {buttonLabel}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 text-white shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Compartir en Redes</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white text-lg p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-slate-300 mb-5">{title}</p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {/* WhatsApp */}
              <a
                href={`https://api.whatsapp.com/send?text=${encodedText}${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-emerald-700/30 hover:bg-emerald-700/50 border border-emerald-600/40 rounded-xl text-emerald-300 font-semibold text-sm transition"
              >
                💬 WhatsApp
              </a>

              {/* X / Twitter */}
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}&hashtags=JugadorLibre,Futbol`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-sky-900/30 hover:bg-sky-900/50 border border-sky-600/40 rounded-xl text-sky-300 font-semibold text-sm transition"
              >
                🐦 X (Twitter)
              </a>

              {/* Facebook */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-blue-900/30 hover:bg-blue-900/50 border border-blue-600/40 rounded-xl text-blue-300 font-semibold text-sm transition"
              >
                📘 Facebook
              </a>

              {/* LinkedIn */}
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 bg-indigo-900/30 hover:bg-indigo-900/50 border border-indigo-600/40 rounded-xl text-indigo-300 font-semibold text-sm transition"
              >
                💼 LinkedIn
              </a>
            </div>

            {/* Copiar Enlace Directo */}
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={url}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none select-all"
              />
              <button
                onClick={copyToClipboard}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-xs font-semibold text-slate-200 transition"
              >
                {copied ? '✓ Copiado' : 'Copiar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
```

---

## 🚀 Modal de Éxito Inmediato (Para el Club tras Publicar)
Cuando el club termina de crear una oferta, este modal debe dispararse automáticamente para incentivar la difusión antes de llevarlo a su panel.
