/**
 * Utilidad para normalizar y resolver URLs de fotos de perfil y escudos institucionales.
 * Evita fallos si la URL fue guardada con localhost, IP privada, puerto interno o SeaweedFS S3.
 */
export function getAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Blob temporal de subida en cliente
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // Extraer el nombre de archivo si contiene avatar-
  if (trimmed.includes('avatar-')) {
    const filename = trimmed.split('/').pop()?.split('?')[0];
    if (filename && filename.startsWith('avatar-')) {
      return `/uploads/${filename}`;
    }
  }

  // Si es una ruta relativa /uploads/...
  if (trimmed.startsWith('/uploads/')) {
    return trimmed;
  }

  return trimmed;
}
