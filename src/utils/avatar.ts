/**
 * Utilidad para normalizar y resolver URLs de fotos de perfil y escudos institucionales.
 * Preserva URLs públicas de Supabase Storage CDN y resuelve URLs internas/locales sin romper Vercel.
 */
function resolveApiOrigin(): string {
  if (typeof window !== 'undefined' && window.location.hostname.includes('jugadorlibre.com')) {
    return 'https://api.jugadorlibre.com';
  }
  const rawApi = process.env.NEXT_PUBLIC_API_URL || '';
  if (rawApi && !rawApi.includes('localhost') && !rawApi.includes('127.0.0.1')) {
    return rawApi.replace(/\/api\/?$/, '');
  }
  return '';
}

export function getAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Blob temporal de subida en cliente
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // URL pública persistente en Supabase Storage CDN
  if (trimmed.startsWith('https://') && trimmed.includes('.supabase.co/storage/')) {
    return trimmed;
  }

  // Normalizar archivos avatar-* heredados (SeaweedFS / localhost / /uploads)
  if (trimmed.includes('avatar-')) {
    const filename = trimmed.split('/').pop()?.split('?')[0];
    if (filename && filename.startsWith('avatar-')) {
      const origin = resolveApiOrigin();
      return origin ? `${origin}/uploads/${filename}` : `/uploads/${filename}`;
    }
  }

  // Si es una ruta relativa /uploads/...
  if (trimmed.startsWith('/uploads/')) {
    const origin = resolveApiOrigin();
    return origin ? `${origin}${trimmed}` : trimmed;
  }

  return trimmed;
}
