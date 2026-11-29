'use client';

import React, { useState, useEffect } from 'react';
import { getAvatarUrl } from '@/utils/avatar';

interface AvatarImageProps {
  src?: string | null;
  alt: string;
  imgClassName?: string;
  fallback: React.ReactNode;
}

export function AvatarImage({
  src,
  alt,
  imgClassName = 'w-full h-full object-cover',
  fallback,
}: AvatarImageProps) {
  const resolvedSrc = getAvatarUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return <>{fallback}</>;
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
