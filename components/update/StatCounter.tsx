"use client";

import { useEffect, useRef, useState } from "react";

// Counts up from 0 to `value` once it scrolls into view — used for the
// "N dự án · N kỹ năng · N kinh nghiệm" stat row. The bigger the numbers
// coming out of the database, the more satisfying this is to watch.
export default function StatCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * value));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, duration]);

  return (
    <div ref={ref} className="stat-num">
      {display}
    </div>
  );
}
