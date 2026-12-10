"use client";

import { useRef, useEffect, useState } from "react";

interface MousePosition {
  x: number;
  y: number;
}

interface UseMouseParallaxOptions {
  /** Sensitivity of the parallax effect (default: 0.02) */
  sensitivity?: number;
  /** Smoothing factor for lerp (default: 0.1) */
  smoothness?: number;
  /** Whether to enable on mobile (default: false) */
  enableMobile?: boolean;
  /** Invert the parallax direction */
  invert?: boolean;
}

export function useMouseParallax(options: UseMouseParallaxOptions = {}) {
  const {
    sensitivity = 0.02,
    smoothness = 0.1,
    enableMobile = false,
    invert = false,
  } = options;

  const [mouse, setMouse] = useState<MousePosition>({ x: 0, y: 0 });
  const targetRef = useRef<MousePosition>({ x: 0, y: 0 });
  const currentRef = useRef<MousePosition>({ x: 0, y: 0 });
  const rafRef = useRef<number>();
  const isMobile = useRef(false);

  useEffect(() => {
    // Check if mobile
    isMobile.current = window.innerWidth < 768;
    if (isMobile.current && !enableMobile) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      targetRef.current = { x: x * sensitivity, y: y * sensitivity };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const x = (touch.clientX / window.innerWidth - 0.5) * 2;
        const y = (touch.clientY / window.innerHeight - 0.5) * 2;
        targetRef.current = { x: x * sensitivity, y: y * sensitivity };
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    // Animation loop for smooth lerp
    const animate = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * smoothness;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * smoothness;
      setMouse({
        x: invert ? -currentRef.current.x : currentRef.current.x,
        y: invert ? -currentRef.current.y : currentRef.current.y,
      });
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [sensitivity, smoothness, enableMobile, invert]);

  return mouse;
}

/**
 * Component that provides mouse parallax to children via context
 */
import { createContext, useContext, ReactNode } from "react";

const MouseParallaxContext = createContext<MousePosition>({ x: 0, y: 0 });

interface MouseParallaxProviderProps {
  children: ReactNode;
  options?: UseMouseParallaxOptions;
}

export function MouseParallaxProvider({ children, options }: MouseParallaxProviderProps) {
  const mouse = useMouseParallax(options);
  return (
    <MouseParallaxContext.Provider value={mouse}>
      {children}
    </MouseParallaxContext.Provider>
  );
}

export function useMouseParallaxContext() {
  return useContext(MouseParallaxContext);
}