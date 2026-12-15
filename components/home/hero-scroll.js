"use client";

import { useEffect, useRef } from "react";

export function computeHeroExitProgress(scrollY, sectionHeight) {
  const range = Math.max(260, sectionHeight * 0.72);
  return Math.min(1, Math.max(0, scrollY / range));
}

export function HeroScrollLayer({ children, direction = "left", className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      node.style.opacity = "1";
      node.style.transform = "none";
      return;
    }

    const xSign = direction === "right" ? 1 : -1;
    let current = 0;
    let target = 0;
    let frameId = null;

    const applyProgress = (p) => {
      if (p <= 0.001) {
        node.style.opacity = "1";
        node.style.transform = "none";
        return;
      }

      const eased = 1 - Math.pow(1 - p, 1.85);
      const tx = xSign * 26 * eased;
      const ty = (direction === "right" ? -18 : -28) * eased;
      const scale = 1 - (direction === "right" ? 0.04 : 0.03) * eased;
      const opacity = Math.max(0, 1 - 0.92 * Math.pow(p, 0.95));

      node.style.opacity = opacity.toFixed(3);
      node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const measureTarget = () => {
      const root = document.documentElement;
      const scrollY = window.scrollY || root.scrollTop || 0;
      const section = node.closest("section");
      const sectionHeight = section?.offsetHeight || window.innerHeight || 720;

      return computeHeroExitProgress(scrollY, sectionHeight);
    };

    const tick = () => {
      frameId = null;
      target = measureTarget();
      const diff = target - current;

      if (Math.abs(diff) <= 0.002) {
        current = target;
        applyProgress(current);
        return;
      }

      current += diff * 0.22;
      applyProgress(current);
      frameId = requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (frameId === null) {
        frameId = requestAnimationFrame(tick);
      }
    };

    target = measureTarget();
    current = target;
    applyProgress(current);

    window.addEventListener("scroll", scheduleTick, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", scheduleTick, { passive: true });

    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", scheduleTick, { capture: true });
      window.removeEventListener("resize", scheduleTick);
    };
  }, [direction]);

  return (
    <div
      ref={ref}
      data-hero-scroll={direction}
      className={`will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:opacity-100 ${className}`}
    >
      {children}
    </div>
  );
}
