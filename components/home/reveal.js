"use client";

import { useEffect, useRef, useState } from "react";

const VARIANTS = {
  rise: {
    hidden: "translate-y-6 opacity-0",
    visible: "translate-y-0 opacity-100",
    motionReduce: "motion-reduce:translate-y-0",
    from: { x: 0, y: 28, scale: 1 },
  },
  "rise-scale": {
    hidden: "translate-y-8 scale-[0.96] opacity-0",
    visible: "translate-y-0 scale-100 opacity-100",
    motionReduce: "motion-reduce:translate-y-0 motion-reduce:scale-100",
    from: { x: 0, y: 38, scale: 0.94 },
  },
  "from-left": {
    hidden: "-translate-x-7 opacity-0",
    visible: "translate-x-0 opacity-100",
    motionReduce: "motion-reduce:translate-x-0",
    from: { x: -34, y: 0, scale: 1 },
  },
  "from-right": {
    hidden: "translate-x-7 opacity-0",
    visible: "translate-x-0 opacity-100",
    motionReduce: "motion-reduce:translate-x-0",
    from: { x: 34, y: 0, scale: 1 },
  },
  "dossier-left": {
    hidden: "-translate-x-7 scale-[0.97] opacity-0",
    visible: "translate-x-0 scale-100 opacity-100",
    motionReduce: "motion-reduce:translate-x-0 motion-reduce:scale-100",
    from: { x: -34, y: 0, scale: 0.96 },
  },
  "dossier-right": {
    hidden: "translate-x-7 scale-[0.97] opacity-0",
    visible: "translate-x-0 scale-100 opacity-100",
    motionReduce: "motion-reduce:translate-x-0 motion-reduce:scale-100",
    from: { x: 34, y: 0, scale: 0.96 },
  },
  "zoom-in": {
    hidden: "scale-[0.95] opacity-0",
    visible: "scale-100 opacity-100",
    motionReduce: "motion-reduce:scale-100",
    from: { x: 0, y: 14, scale: 0.94 },
  },
};

export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export function computeReversibleTarget({
  docTop,
  scrollY,
  vh,
  maxScroll,
  staggerPx = 0,
}) {
  if (vh <= 0) {
    return 1;
  }

  const rawStart = docTop - vh * 0.96 + staggerPx;
  const rawEnd = docTop - vh * 0.44 + staggerPx;

  // Ensure elements near the bottom of the document always reach 1.0 before maxScroll.
  const endScroll = Math.max(1, Math.min(Math.max(1, maxScroll - 6), rawEnd));
  const minWindow = Math.min(320, vh * 0.36);
  const startScroll = Math.max(0, Math.min(rawStart, endScroll - minWindow));
  const range = Math.max(1, endScroll - startScroll);

  return clamp01((scrollY - startScroll) / range);
}

export function Reveal({
  children,
  delay = 0,
  duration = 700,
  variant = "rise",
  reversible = false,
  as = "div",
  className = "",
}) {
  const Component = as;
  const ref = useRef(null);
  const revealedRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [settled, setSettled] = useState(false);

  const selectedVariant = VARIANTS[variant] ?? VARIANTS.rise;

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      if (reversible) {
        node.style.opacity = "1";
        node.style.transform = "none";
        node.style.setProperty("--reveal-p", "1");
        node.setAttribute("data-revealed", "true");
        return;
      }

      const rafId = requestAnimationFrame(() => {
        revealedRef.current = true;
        setVisible(true);
        setSettled(true);
      });
      return () => cancelAnimationFrame(rafId);
    }

    if (reversible) {
      const from = selectedVariant.from;
      const staggerPx = Math.min(140, (Number(delay) || 0) * 0.35);

      let current = 0;
      let target = 0;
      let currentTy = 0;
      let frameId = null;

      const applyProgress = (p) => {
        const eased = 1 - Math.pow(1 - p, 2.2);
        const opacity = p <= 0.001 ? 0 : Math.min(1, Math.pow(p, 0.82));
        const tx = from.x * (1 - eased);
        const ty = from.y * (1 - eased);
        const scale = from.scale + (1 - from.scale) * eased;

        currentTy = p >= 0.999 ? 0 : ty;

        if (p >= 0.999) {
          node.style.opacity = "1";
          node.style.transform = "none";
          node.style.setProperty("--reveal-p", "1");
          node.setAttribute("data-revealed", "true");
        } else {
          node.style.opacity = opacity.toFixed(3);
          node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          node.style.setProperty("--reveal-p", eased.toFixed(3));
          node.setAttribute("data-revealed", p > 0.15 ? "true" : "false");
        }
      };

      const measureTarget = () => {
        const root = document.documentElement;
        const scrollY = window.scrollY || root.scrollTop || 0;
        const vh = window.innerHeight || root.clientHeight || 0;
        const maxScroll = Math.max(0, root.scrollHeight - vh);
        const rect = node.getBoundingClientRect();
        // Subtract current applied translateY so measured docTop never drifts with animation.
        const layoutTop = rect.top - currentTy;
        const docTop = layoutTop + scrollY;

        return computeReversibleTarget({
          docTop,
          scrollY,
          vh,
          maxScroll,
          staggerPx,
        });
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

      // Snap immediately on mount to match initial scroll position (e.g., hash links).
      target = measureTarget();
      current = target;
      applyProgress(current);

      window.addEventListener("scroll", scheduleTick, {
        passive: true,
        capture: true,
      });
      window.addEventListener("resize", scheduleTick, { passive: true });

      let resizeObserver = null;
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(scheduleTick);
        resizeObserver.observe(document.documentElement);
      }

      return () => {
        if (frameId !== null) {
          cancelAnimationFrame(frameId);
        }
        window.removeEventListener("scroll", scheduleTick, { capture: true });
        window.removeEventListener("resize", scheduleTick);
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
      };
    }

    if (revealedRef.current) {
      const rafId = requestAnimationFrame(() => {
        setVisible(true);
        setSettled(true);
      });
      return () => cancelAnimationFrame(rafId);
    }

    let settleTimer = null;

    const triggerReveal = () => {
      if (revealedRef.current) {
        return;
      }

      revealedRef.current = true;
      setVisible(true);

      const totalDelay = (Number(delay) || 0) + (Number(duration) || 700) + 60;
      settleTimer = setTimeout(() => {
        setSettled(true);
      }, totalDelay);
    };

    const isInOrAboveViewport = () => {
      const rect = node.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight || 0;
      return rect.top <= viewportHeight - 16;
    };

    let observer = null;
    let listenersAttached = false;

    const cleanupTriggers = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (listenersAttached) {
        window.removeEventListener("scroll", checkPosition, { capture: true });
        window.removeEventListener("resize", checkPosition);
        listenersAttached = false;
      }
    };

    const revealOnce = () => {
      cleanupTriggers();
      triggerReveal();
    };

    function checkPosition() {
      if (!revealedRef.current && isInOrAboveViewport()) {
        revealOnce();
      }
    }

    const initialRaf = requestAnimationFrame(() => {
      if (isInOrAboveViewport()) {
        revealOnce();
      }
    });

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (
            entries.some(
              (entry) =>
                entry.isIntersecting || entry.boundingClientRect.top < 0
            )
          ) {
            revealOnce();
          }
        },
        { threshold: 0.04, rootMargin: "0px 0px -16px 0px" }
      );
      observer.observe(node);
    }

    window.addEventListener("scroll", checkPosition, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", checkPosition, { passive: true });
    listenersAttached = true;

    return () => {
      cancelAnimationFrame(initialRaf);
      cleanupTriggers();
      if (settleTimer !== null) {
        clearTimeout(settleTimer);
      }
    };
  }, [delay, duration, reversible, selectedVariant]);

  if (reversible) {
    return (
      <Component
        ref={ref}
        data-reveal={variant}
        data-revealed="false"
        className={`group/reveal opacity-0 will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:opacity-100 ${className}`}
      >
        {children}
      </Component>
    );
  }

  const animationClasses = settled
    ? "opacity-100"
    : `transition-[opacity,translate,scale] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,translate,scale] ${selectedVariant.motionReduce} motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? selectedVariant.visible : selectedVariant.hidden
      }`;

  const inlineStyle = !settled
    ? {
        transitionDuration: `${duration}ms`,
        ...(delay ? { transitionDelay: `${delay}ms` } : {}),
      }
    : undefined;

  return (
    <Component
      ref={ref}
      data-reveal={variant}
      data-revealed={visible ? "true" : "false"}
      style={inlineStyle}
      className={`group/reveal ${animationClasses} ${className}`}
    >
      {children}
    </Component>
  );
}
