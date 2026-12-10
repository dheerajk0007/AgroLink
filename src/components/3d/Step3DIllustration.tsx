"use client";

import { Canvas3D } from "@/components/3d/Canvas3D";
import { StepModel, AnimatedStepModel } from "@/components/3d/models/StepModels";
import { Suspense, useRef, useEffect, useState } from "react";
import { useScrollParallax } from "@/components/3d/ScrollParallax";

interface Step3DIllustrationProps {
  /** Step number (1-4) */
  step: number;
  /** Accent color */
  color?: string;
  /** Step title */
  title: string;
  /** Step description */
  description: string;
  /** Step number label */
  stepLabel: string;
  /** Animation delay */
  delay?: number;
  /** Canvas size */
  size?: number;
  /** Canvas className */
  canvasClassName?: string;
}

/**
 * Individual step with 3D illustration
 */
export function Step3DIllustration({
  step,
  color = "#16A34A",
  title,
  description,
  stepLabel,
  delay = 0,
  size = 1,
  canvasClassName = "w-full h-48 md:h-56",
}: Step3DIllustrationProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { progress, ref: scrollRef } = useScrollParallax({
    target: canvasRef.current ?? undefined,
    offset: 100,
    once: true,
  });

  // Combine intersection observer with scroll progress
  useEffect(() => {
    if (!canvasRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { rootMargin: "50px", threshold: 0.1 }
    );

    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  const prefersReducedMotion = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div ref={scrollRef} className="relative">
      {/* 3D Illustration */}
      <div
        ref={canvasRef}
        className={`${canvasClassName} mx-auto transition-opacity duration-700 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        {isVisible && (
          <Suspense fallback={null}>
            <Canvas3D
              camera={{ position: [0, 0.5, 4], fov: 30 }}
              shadows={true}
              dpr={[1, 1.5]}
              gl={{ alpha: true, antialias: true }}
              style={{ width: "100%", height: "100%" }}
            >
              <ambientLight intensity={0.7} />
              <directionalLight
                position={[3, 5, 3]}
                intensity={1.2}
                castShadow
                shadowMapSizeWidth={1024}
                shadowMapSizeHeight={1024}
              />
              <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.3} />

              {prefersReducedMotion ? (
                <StepModel step={step} color={color} progress={1} size={size} />
              ) : (
                <AnimatedStepModel
                  step={step}
                  color={color}
                  scrollProgress={progress}
                  size={size}
                />
              )}

              {/* Ground plane for shadows */}
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -1, 0]}
                receiveShadow
              >
                <circleGeometry args={[3, 32]} />
                <meshStandardMaterial
                  color="#000000"
                  transparent
                  opacity={0.1}
                  depthWrite={false}
                />
              </mesh>
            </Canvas3D>
          </Suspense>
        )}
      </div>

      {/* Step Content */}
      <div className="text-center mt-6 relative z-10">
        <p className="text-5xl font-extrabold text-muted/50">{stepLabel}</p>
        <div className={`w-14 h-14 rounded-xl bg-[hsl(var(--primary)/0.1)] text-primary flex items-center justify-center mt-4 mx-auto`}>
          {getStepIcon(step)}
        </div>
        <h3 className="font-semibold text-foreground mt-4">{title}</h3>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

/**
 * Grid of step illustrations
 */
interface Step3DGridProps {
  steps: Array<{
    step: number;
    title: string;
    description: string;
    stepLabel: string;
    color?: string;
  }>;
  className?: string;
}

export function Step3DGrid({ steps, className = "" }: Step3DGridProps) {
  return (
    <div className={`grid lg:grid-cols-4 gap-6 ${className}`}>
      {steps.map((stepData, i) => (
        <Step3DIllustration
          key={stepData.step}
          step={stepData.step}
          title={stepData.title}
          description={stepData.description}
          stepLabel={stepData.stepLabel}
          color={stepData.color}
          delay={i * 0.1}
        />
      ))}
    </div>
  );
}

/**
 * Get icon for step
 */
function getStepIcon(step: number) {
  const icons: Record<number, React.ReactNode> = {
    1: <UserCheckIcon className="h-7 w-7" />,
    2: <SearchIcon className="h-7 w-7" />,
    3: <BarChartIcon className="h-7 w-7" />,
    4: <ShieldIcon className="h-7 w-7" />,
  };
  return icons[step] ?? <UserCheckIcon className="h-7 w-7" />;
}

// Inline icons to avoid import issues
function UserCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <polyline points="17 11 19 13 22 10" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function BarChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export default Step3DIllustration;