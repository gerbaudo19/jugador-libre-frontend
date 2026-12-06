'use client';

import React, { useState, useEffect } from 'react';
import { getAvatarUrl } from '@/utils/avatar';

export type AvatarVariant = 'person' | 'club';

interface AvatarImageProps {
  src?: string | null;
  alt: string;
  imgClassName?: string;
  fallback?: React.ReactNode;
  variant?: AvatarVariant;
}

/**
 * Silueta por defecto estilo red social clásica para perfiles sin foto o con URL rota (404),
 * integrada con la paleta pizarra oscura de Jugador Libre.
 */
export function DefaultAvatarSilhouette({
  variant = 'person',
  className = 'w-full h-full',
}: {
  variant?: AvatarVariant;
  className?: string;
}) {
  if (variant === 'club') {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-[#161D1A] text-[#7D8882] select-none ${className}`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[62%] h-[62%]"
        >
          <path
            d="M32 7L12 15V30C12 43.5 20.5 54.6 32 58C43.5 54.6 52 43.5 52 30V15L32 7Z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="30" r="8" stroke="currentColor" strokeWidth="2.2" />
          <path d="M32 22V38M24 30H40" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex items-end justify-center bg-[#161D1A] text-[#7D8882] overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[88%] h-[88%]"
      >
        <circle cx="32" cy="23" r="12" fill="currentColor" />
        <path
          d="M10 60C10 47.8497 19.8497 38 32 38C44.1503 38 54 47.8497 54 60V64H10V60Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export function AvatarImage({
  src,
  alt,
  imgClassName = 'w-full h-full object-cover',
  variant = 'person',
}: AvatarImageProps) {
  const resolvedSrc = getAvatarUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return <DefaultAvatarSilhouette variant={variant} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      className={imgClassName}
      onError={() => setHasError(true)}
    />
  );
}
