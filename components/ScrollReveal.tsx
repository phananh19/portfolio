"use client";

import { useEffect } from "react";

// Mounted once on the public page. Animates any .lp-reveal element into
// view as it enters the viewport, and fills .lp-skill-fill bars to their
// data-w percentage. Works across all server-rendered sections because it
// queries the live DOM after hydration, not React state.
export default function ScrollReveal() {
  useEffect(() => {
    const reveals = document.querySelectorAll(".lp-reveal");
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add("lp-in"), i * 40);
            ro.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    reveals.forEach((el) => ro.observe(el));

    const fills = document.querySelectorAll<HTMLElement>(".lp-skill-fill");
    const fio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.width = `${el.dataset.w ?? 0}%`;
            fio.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );
    fills.forEach((el) => fio.observe(el));

    return () => {
      ro.disconnect();
      fio.disconnect();
    };
  }, []);

  return null;
}
