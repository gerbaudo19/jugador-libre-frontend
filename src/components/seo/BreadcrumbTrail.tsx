import React from 'react';
import Link from 'next/link';
import { safeJsonLd } from '../../lib/json-ld';

export interface BreadcrumbItem {
  name: string;
  href: string;
  absoluteUrl: string;
}

interface BreadcrumbTrailProps {
  items: BreadcrumbItem[];
  className?: string;
  visuallyHidden?: boolean;
}

/**
 * Componente accesible (<nav aria-label="Breadcrumbs"><ol>...) + Schema.org BreadcrumbList JSON-LD
 * alineado con Google Rich Results y Modern Web Guidance.
 */
export function BreadcrumbTrail({
  items,
  className = '',
  visuallyHidden = false,
}: BreadcrumbTrailProps) {
  if (!items.length) return null;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.absoluteUrl,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <nav
        aria-label="Breadcrumbs"
        className={visuallyHidden ? 'sr-only' : className}
      >
        <ol className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-[#A0A8A3] list-none p-0 m-0">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.href}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#6D7671] select-none">
                    /
                  </span>
                )}
                <Link
                  href={item.href}
                  aria-current={isLast ? 'page' : undefined}
                  className={
                    isLast
                      ? 'font-semibold text-[#ECEAE4] underline decoration-[#22C55E]/60 underline-offset-4'
                      : 'text-[#A0A8A3] hover:text-[#22C55E] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22C55E]'
                  }
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
