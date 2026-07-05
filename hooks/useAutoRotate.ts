"use client";

import { useEffect, useRef, useState } from "react";

// Cycles an index 0..length-1 every `intervalMs` (default 10s), pausable
// on hover, with a `cycleKey` that bumps on every change (manual or auto)
// so callers can key a progress-bar element to restart its CSS animation.
export function useAutoRotate(length: number, intervalMs = 10000) {
  const [index, setIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (length <= 1) return;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      setIndex((i) => (i + 1) % length);
      setCycleKey((k) => k + 1);
    }, intervalMs);
    return () => clearInterval(id);
  }, [length, intervalMs]);

  const goTo = (i: number) => {
    setIndex(i);
    setCycleKey((k) => k + 1);
  };

  return {
    index,
    goTo,
    pause: () => { pausedRef.current = true; },
    resume: () => { pausedRef.current = false; },
    cycleKey,
  };
}
