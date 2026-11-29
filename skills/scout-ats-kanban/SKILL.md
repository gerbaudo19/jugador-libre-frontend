---
name: scout-ats-kanban
description: Panel frontend para clubes y agentes para gestionar postulaciones recibidas (ATS Deportivo tipo Kanban) con vista rápida de ficha y video.
---

# 📋 Skill: Embudo de Candidatos y ATS Deportivo (Scout Kanban UI)

Esta skill define la implementación frontend para que los clubes, directores técnicos y agentes puedan revisar, clasificar y seleccionar a los futbolistas que se postularon a sus convocatorias.

## 🎯 Principios de Diseño
1. **Embudo Claro de 4 Estados:**
   - `Recibido`: Postulación recién enviada.
   - `En Revisión`: El reclutador abrió la ficha técnica o vio el video.
   - `Preseleccionado`: Candidato de interés para prueba o contacto directo.
   - `Descartado`: No se ajusta al perfil de la búsqueda.
2. **Drawer / Modal Lateral Rápido:** Al hacer clic en un candidato, no se recarga la pantalla; se abre un panel lateral con la ficha técnica completa y el reproductor de video de YouTube/Vimeo listo.
3. **Acceso Inmediato a WhatsApp:** Botón directo para contactar a los preseleccionados con mensaje personalizado.

---

## 💻 Componente React de Tarjeta de Candidato

```tsx
import React from 'react';

export interface ApplicantSummary {
  applicationId: string;
  playerId: string;
  fullName: string;
  age: number;
  position: string;
  heightCm: number;
  weightKg: number;
  preferredFoot: string;
  featuredVideoUrl?: string;
  phoneWhatsapp?: string;
  status: 'recibido' | 'revision' | 'preseleccionado' | 'descartado';
  appliedAt: string;
}

interface ApplicantCardProps {
  applicant: ApplicantSummary;
  onOpenDetails: (applicant: ApplicantSummary) => void;
  onStatusChange: (applicationId: string, newStatus: ApplicantSummary['status']) => void;
}

export const ApplicantCard: React.FC<ApplicantCardProps> = ({
  applicant,
  onOpenDetails,
  onStatusChange,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-white shadow-md transition">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-bold text-base text-slate-100 hover:text-emerald-400 cursor-pointer" onClick={() => onOpenDetails(applicant)}>
            {applicant.fullName}
          </h4>
          <p className="text-xs text-slate-400">{applicant.position} • {applicant.age} años</p>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
          {applicant.preferredFoot}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-300 py-2 border-y border-slate-800/80 my-2">
        <span>📏 {applicant.heightCm} cm</span>
        <span>⚖️ {applicant.weightKg} kg</span>
        {applicant.featuredVideoUrl && (
          <span className="text-emerald-400 flex items-center gap-1">
            ▶️ Con Video
          </span>
        )}
      </div>

      <div className="flex justify-between items-center mt-3 pt-1">
        <select
          value={applicant.status}
          onChange={(e) => onStatusChange(applicant.applicationId, e.target.value as ApplicantSummary['status'])}
          className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-500"
        >
          <option value="recibido">Recibido</option>
          <option value="revision">En Revisión</option>
          <option value="preseleccionado">⭐ Preseleccionado</option>
          <option value="descartado">Descartado</option>
        </select>

        <button
          onClick={() => onOpenDetails(applicant)}
          className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition"
        >
          Ver Ficha →
        </button>
      </div>
    </div>
  );
};
```

---

## ✅ Reglas de Interfaz para el Reclutador
- Si el candidato está en estado `preseleccionado`, mostrar un botón verde con el icono de WhatsApp para iniciar la citación en 1 toque.
- Posibilidad de filtrar a los postulantes dentro de la misma oferta por estatura mínima o pierna hábil.
