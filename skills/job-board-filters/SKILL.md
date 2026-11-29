---
name: job-board-filters
description: Componentes y arquitectura de catálogo de ofertas de empleo con filtros deportivos multifacéticos estilo Computrabajo / Indeed para Jugador Libre.
---

# 🔍 Skill: Catálogo de Convocatorias y Filtros Estilo Indeed / Computrabajo

Esta skill define la implementación frontend para explorar, buscar y filtrar convocatorias de fútbol de clubes y agentes con un diseño ágil, responsivo y sin recargas completas de página.

## 🎯 Principios de Diseño
1. **Filtros Sincronizados con URL (Query Params):** Cada filtro (posición, edad, ciudad, condición) se sincroniza con `window.location.search` para permitir guardar búsquedas o compartir enlaces filtrados.
2. **Paginación Ágil / Infinite Scroll:** Carga progresiva de 15 convocatorias por página para optimizar el consumo de datos móviles.
3. **Tarjeta de Empleo Clara:** Cada tarjeta resume en un vistazo la posición buscada, el club, el rango de edad y la condición económica.

---

## 🛠️ Estado y Manejo de Filtros

```typescript
export interface JobFiltersState {
  searchQuery: string;
  position: string;
  minAge: number | '';
  maxAge: number | '';
  country: string;
  compensation: string; // 'sueldo' | 'viaticos' | 'hospedaje' | 'amateur' | ''
}

export const INITIAL_FILTERS: JobFiltersState = {
  searchQuery: '',
  position: '',
  minAge: '',
  maxAge: '',
  country: '',
  compensation: ''
};
```

---

## 💻 Componente React de Barra de Filtros Deportivos

```tsx
import React from 'react';
import { JobFiltersState } from './types';

interface FilterProps {
  filters: JobFiltersState;
  onChange: (updated: Partial<JobFiltersState>) => void;
  onReset: () => void;
}

const POSITIONS = [
  'Todas las posiciones',
  'Arquero',
  'Lateral Derecho',
  'Marcador Central',
  'Lateral Izquierdo',
  'Volante Central',
  'Volante Mixto',
  'Enganche / Mediapunta',
  'Extremo',
  'Delantero Centro'
];

export const JobBoardFilters: React.FC<FilterProps> = ({ filters, onChange, onReset }) => {
  return (
    <aside className="w-full lg:w-72 bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white h-fit">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">Filtros de Búsqueda</h2>
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-emerald-400 underline transition"
        >
          Limpiar
        </button>
      </div>

      {/* Posición */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">Posición en el campo</label>
        <select
          value={filters.position}
          onChange={(e) => onChange({ position: e.target.value === 'Todas las posiciones' ? '' : e.target.value })}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
        >
          {POSITIONS.map((pos) => (
            <option key={pos} value={pos}>{pos}</option>
          ))}
        </select>
      </div>

      {/* Rango de Edad */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">Rango de Edad</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Mínima (ej. 17)"
            value={filters.minAge}
            onChange={(e) => onChange({ minAge: e.target.value ? Number(e.target.value) : '' })}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          />
          <input
            type="number"
            placeholder="Máxima (ej. 23)"
            value={filters.maxAge}
            onChange={(e) => onChange({ maxAge: e.target.value ? Number(e.target.value) : '' })}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Condición Económica */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">Condiciones</label>
        <select
          value={filters.compensation}
          onChange={(e) => onChange({ compensation: e.target.value })}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
        >
          <option value="">Cualquier condición</option>
          <option value="sueldo">Con Sueldo / Contrato</option>
          <option value="viaticos">Con Viáticos Cubiertos</option>
          <option value="hospedaje">Con Pensión / Hospedaje</option>
          <option value="amateur">Competitivo / Amateur</option>
        </select>
      </div>
    </aside>
  );
};
```

---

## ⚽ Tarjeta de Oportunidad (Job Card)
- Badge con la posición solicitada en color destacado.
- Título claro y nombre del club verificado.
- Iconos rápidos para Ubicación (`📍 Córdoba, Argentina`) y Rango de Edad (`🎂 18 - 22 años`).
- Botón directo *"Postularme con mi Ficha Técnica"*.
