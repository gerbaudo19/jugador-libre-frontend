/**
 * Sanitiza objetos o estructuras de datos para incrustación segura en etiquetas
 * `<script type="application/ld+json">` dentro de Server Components de Next.js.
 * 
 * Reemplaza '<' por su secuencia de escape Unicode '\\u003c' para evitar que el
 * analizador HTML termine prematuramente el script ante cadenas como '</script>'.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
