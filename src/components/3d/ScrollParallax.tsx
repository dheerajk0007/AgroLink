"use client";

import { useRef, useEffect, useState } from "react";

interface ScrollProgress {
  progress: number; // 0-1
  direction: "up" | "down" | "none";
  isInView: boolean;
}

interface UseScrollParallaxOptions {
  /** Element or selector to track */
  target?: HTMLElement | string | null;
  /** Offset from top to start tracking (default: 0) */
  offset?: number;
  /** Once triggered, stay triggered (default: false) */
  once?: boolean;
  /** Threshold for intersection observer (default: 0.1) */
  threshold?: number;
}

export function useScrollParallax(options: UseScrollParallaxOptions = {}) {
  const {
    target,
    offset = 0,
    once = false,
    threshold = 0.1,
  } = options;

  const [progress, setProgress] = useState<ScrollProgress>({
    progress: 0,
    direction: "none",
    isInView: false,
  });
  const elementRef = useRef<HTMLElement | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const element = typeof target === "string"
      ? document.querySelector(target)
      : target ?? elementRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setProgress((prev) => ({ ...prev, isInView: entry.isIntersecting }));
        });
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: `${offset}px` }
    );

    observer.observe(element);

    const handleScroll = () => {
      const rect = element.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementHeight = rect.height;

      // Calculate progress (0 when top of element at bottom of viewport, 1 when bottom at top)
      const start = -elementHeight - offset;
      const end = windowHeight + offset;
      const current = rect.top;
      const rawProgress = 1 - (current - start) / (end - start);
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));

      const direction = window.scrollY > lastScrollY.current ? "down" : "up";
      lastScrollY.current = window.scrollY;

      setProgress((prev) => {
        if (once && prev.progress >= 1) return prev;
        return {
          progress: clampedProgress,
          direction,
          isInView: prev.isInView,
        };
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial calculation

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [target, offset, once, threshold]);

  return { ref: elementRef, ...progress };
}

/**
 * Hook for scroll-based animations with keyframes
 */
interface Keyframe {
  progress: number; // 0-1
  value: number | number[];
}

export function useScrollAnimation(keyframes: Keyframe[], options: UseScrollParallaxOptions = {}) {
  const { progress } = useScrollParallax(options);

  // Interpolate between keyframes
  const value = progress === 0 || progress === 1
    ? keyframes.find((k) => k.progress === progress)?.value ?? keyframes[0].value
    : interpolate(keyframes, progress);

  return { progress, value, ...progress };
}

function interpolate(keyframes: Keyframe[], progress: number): number | number[] {
  // Find surrounding keyframes
  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (progress >= keyframes[i].progress && progress <= keyframes[i + 1].progress) {
      prev = keyframes[i];
      next = keyframes[i + 1];
      break;
    }
  }

  const localProgress = (progress - prev.progress) / (next.progress - prev.progress);
  const easedProgress = easeInOutCubic(localProgress);

  if (Array.isArray(prev.value) && Array.isArray(next.value)) {
    return prev.value.map((v, i) => v + (next.value[i] - v) * easedProgress);
  }

  return prev.value + (next.value - prev.value) * easedProgress;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}