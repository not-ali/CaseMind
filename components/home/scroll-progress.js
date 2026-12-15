"use client";

import { useEffect, useRef } from "react";

export function calculateScrollProgress(scrollTop, scrollHeight, clientHeight) {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0 || scrollTop <= 0) {
    return 0;
  }
  if (scrollTop >= maxScroll - 1) {
    return 1;
  }
  return Math.min(1, Math.max(0, scrollTop / maxScroll));
}

export function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    let frameId = null;

    const updateProgress = () => {
      frameId = null;
      const bar = barRef.current;
      if (!bar) {
        return;
      }

      const root = document.documentElement;
      const scrollTop = window.scrollY || root.scrollTop || 0;
      const clientHeight = window.innerHeight || root.clientHeight || 0;
      const progress = calculateScrollProgress(
        scrollTop,
        root.scrollHeight,
        clientHeight
      );

      bar.style.width = `${(progress * 100).toFixed(3)}%`;
    };

    const scheduleUpdate = () => {
      if (frameId !== null) {
        return;
      }
      frameId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none sticky top-16 z-40 h-0 w-full"
    >
      <div className="h-[2px] w-full overflow-hidden">
        <div
          ref={barRef}
          className="h-full w-0 bg-accent motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}
