# ⚽ Jugador Libre — Frontend

Repositorio de la aplicación web de **Jugador Libre**, la plataforma de empleo y reclutamiento deportivo estilo Computrabajo/Indeed para futbolistas, clubes y agentes.

Diseñado bajo la premisa de **costo operativo ultra-bajo ($0 en almacenamiento S3)** y **videos mediante enlaces externos**.

---

## 🚀 Stack Tecnológico

- **Framework:** Next.js (App Router) o React + Vite
- **Estilos:** Tailwind CSS (Mobile-First)
- **Validación de Formularios:** Zod + React Hook Form
- **Componentes e Iconografía:** Lucide React / Tailwind UI
- **Redes Sociales:** Web Share API (`navigator.share`) + Fallback social modals
- **Reproducción de Video:** Iframe responsivo para YouTube, Vimeo y Google Drive

---

## 📂 Estructura del Repositorio

```text
frontend/
├── skills/                     # Skills y guías de desarrollo frontend
│   ├── digital-cv-ui/          # UI de la Ficha Técnica sin archivos
│   ├── video-embed-player/     # Reproductor seguro de video externo
│   ├── social-sharing-ui/      # Botones y modales para compartir en redes
│   ├── job-board-filters/      # Catálogo y filtros deportivos tipo Indeed
│   └── scout-ats-kanban/       # Panel ATS para gestión de candidatos
├── src/
│   ├── app/                    # Rutas y páginas de la aplicación
│   ├── components/             # Componentes reutilizables
│   │   ├── cv/                 # Ficha técnica y formulario biométrico
│   │   ├── video/              # Reproductor embebido de highlights
│   │   ├── jobs/               # Listado y filtros de convocatorias
│   │   ├── social/             # Componente de compartir en redes
│   │   └── ats/                # Panel de revisión para clubes
│   ├── hooks/                  # Hooks personalizados
│   ├── lib/                    # Utilidades y configuración de API
│   └── types/                  # Definiciones de TypeScript
├── package.json
└── README.md
```

---

## 📦 Scripts Disponibles

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar en producción
npm start
```

---

## 🎯 Restricciones de Implementación Clave
1. **No incluir `<input type="file">`:** Toda la información del jugador se carga en campos estructurados (el perfil web ES el CV).
2. **Videos solo por URL:** No se admiten cargas binarias de video. Se sanitizan las URLs de YouTube/Vimeo y se embeben con `aspect-video`.
3. **Compartir en 1 clic:** Tanto el jugador (su perfil) como el club (su oferta) cuentan con botones de difusión directa para WhatsApp y redes sociales.
