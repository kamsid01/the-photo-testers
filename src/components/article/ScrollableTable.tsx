'use client';

import React, { useEffect, useRef, useState } from 'react';

export function ScrollableTable({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const check = () => {
      setOverflows(el.scrollWidth > el.clientWidth + 2);
    };

    check();
    window.addEventListener('resize', check);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(check);
      ro.observe(el);
    }
    return () => {
      window.removeEventListener('resize', check);
      ro?.disconnect();
    };
  }, []);

  return (
    <div className="my-6">
      <div
        ref={wrapRef}
        className="w-full overflow-x-auto border border-[#DFE2DB] rounded bg-white"
        tabIndex={0}
        role="region"
        aria-label="Comparison table"
      >
        {children}
      </div>
      {overflows && (
        <p className="mt-1.5 text-[12.5px] text-[#60645F] text-right">
          Scroll the table sideways →
        </p>
      )}
    </div>
  );
}
