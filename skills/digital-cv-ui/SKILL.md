---
name: digital-cv-ui
description: Guía y componentes para la Ficha Técnica y CV Digital del futbolista en Jugador Libre (100% nativo, mobile-first, sin subida de archivos).
---

# 📱 Skill: Ficha Técnica Digital del Futbolista (CV UI sin Archivos)

Esta skill define la implementación frontend para la creación, edición y visualización del CV deportivo del jugador en **Jugador Libre**, bajo la premisa de **cero almacenamiento de archivos PDF/Word**.

## 🎯 Principios de Diseño
1. **El perfil ES el CV:** Toda la información deportiva y biométrica se ingresa mediante formularios controlados y se visualiza en una tarjeta técnica unificada.
2. **Mobile First:** Diseñado para futbolistas que acceden desde smartphones, con controles táctiles grandes y selectores intuitivos.
3. **Cero Inputs de Archivo:** No incluir etiquetas `<input type="file">`.

---

## 🛠️ Componentes Clave

### 1. Formulario Biométrico y Posición
- Selectores de posición principal y secundaria basados en taxonomía estándar:
  - *Arquero, Lateral Derecho, Marcador Central, Lateral Izquierdo, Volante Defensivo, Volante Mixto, Enganche/Mediapunta, Extremo Derecho, Extremo Izquierdo, Delantero Centro*.
- Selectores de pierna hábil (*Diestro, Zurdo, Ambidiestro*).
- Sliders o inputs numéricos con validación en tiempo real para altura (cm) y peso (kg).
- Switches o toggles para:
  - `pasaporte_comunitario`: Booleano (muestra badge "Pasaporte UE / Comunitario").
  - `disponibilidad_viajar`: Booleano ("Dispuesto a reubicarse").

### 2. Constructor de Trayectoria Deportiva (Timeline)
- Lista dinámica interactiva donde el jugador añade clubes:
  - Formulario modal o inline: `Club`, `División/Categoría`, `Año Inicio`, `Año Fin` (o toggle "Actualmente aquí"), `Logros/Notas` (máx. 200 caracteres).
  - Renderizado en componente de línea de tiempo cronológica (*Timeline*).

---

## 💻 Ejemplo de Implementación (React + Tailwind CSS)

```tsx
import React, { useState } from 'react';

interface PlayerProfile {
  firstName: string;
  lastName: string;
  birthDate: string;
  heightCm: number;
  weightKg: number;
  preferredFoot: 'Derecha' | 'Izquierda' | 'Ambidiestro';
  primaryPosition: string;
  hasEuPassport: boolean;
  canRelocate: boolean;
}

export const DigitalCvHeader: React.FC<{ player: PlayerProfile }> = ({ player }) => {
  const age = new Date().getFullYear() - new Date(player.birthDate).getFullYear();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/20 mb-2">
            JUGADOR LIBRE
          </span>
          <h1 className="text-3xl font-bold tracking-tight">{player.firstName} {player.lastName}</h1>
          <p className="text-slate-400 text-lg font-medium">{player.primaryPosition} • {age} años</p>
        </div>

        <div className="grid grid-cols-3 gap-3 bg-slate-800/60 p-3 rounded-xl border border-slate-700/50 text-center">
          <div>
            <span className="text-xs text-slate-400 block">Altura</span>
            <span className="font-bold text-slate-100">{player.heightCm} cm</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Peso</span>
            <span className="font-bold text-slate-100">{player.weightKg} kg</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Pie Hábil</span>
            <span className="font-bold text-slate-100">{player.preferredFoot}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {player.hasEuPassport && (
          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-md border border-blue-500/20">
            🇪🇺 Pasaporte Comunitario
          </span>
        )}
        {player.canRelocate && (
          <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-xs rounded-md border border-amber-500/20">
            ✈️ Disponibilidad para viajar
          </span>
        )}
      </div>
    </div>
  );
};
```

---

## ✅ Criterios de Calidad Frontend
- Sin dependencias de subida de archivos ni librerías de conversión a PDF en cliente.
- Validación inmediata de campos biométricos con Zod / Yup antes del guardado.
- Accesibilidad en contraste de texto y navegación táctil en pantallas desde 360px de ancho.
