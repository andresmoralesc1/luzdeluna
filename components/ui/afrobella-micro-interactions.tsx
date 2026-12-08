'use client';

import React, { useEffect, useState } from 'react';

/**
 * Hairline scroll-progress indicator rendered across all AfroBella pages
 * via TenantShell. Uses passive scroll + rAF for zero layout jank.
 */
export function AfroBellaScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / scrollable) * 100));
      setProgress(pct);
      frame = 0;
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2.5px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#B84E68] via-[#A3324E] to-[#D97706] transition-[width] duration-150 ease-out"
        style={{ width: `${progress.toFixed(1)}%` }}
      />
    </div>
  );
}
