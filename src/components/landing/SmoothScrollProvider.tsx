'use client';

import React, { useEffect } from 'react';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Observador para apariciones coreografiadas ([data-reveal] y .jl-shutter)
    const observeAll = () => {
      if (!('IntersectionObserver' in window)) return null;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      document
        .querySelectorAll('[data-reveal], .jl-shutter')
        .forEach((el) => io.observe(el));
      return io;
    };

    const io = observeAll();

    if (prefersReducedMotion || !isFinePointer) {
      return () => {
        io?.disconnect();
      };
    }

    let lenisInstance: any = null;
    let rafId: number;

    const initLenis = async () => {
      try {
        const Lenis = (await import('lenis')).default;
        lenisInstance = new Lenis({
          lerp: 0.11,
          smoothWheel: true,
          wheelMultiplier: 0.95,
        });

        const raf = (time: number) => {
          lenisInstance?.raf(time);
          rafId = requestAnimationFrame(raf);
        };

        rafId = requestAnimationFrame(raf);
      } catch (err) {
        console.warn('Smooth scroll fallback to native', err);
      }
    };

    initLenis();

    return () => {
      io?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (lenisInstance) lenisInstance.destroy();
    };
  }, []);

  return <>{children}</>;
}
