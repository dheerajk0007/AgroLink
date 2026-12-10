"use client";

import { Canvas3D } from "@/components/3d/Canvas3D";
import { FeatureModel, AnimatedFeatureModel } from "@/components/3d/models/FeatureModels";
import { Suspense, useRef, useEffect, useState } from "react";

interface Feature3DCardProps {
  /** Feature type */
  type: "equipment" | "workers" | "booking" | "payments" | "weather" | "ai" | "reviews" | "analytics";
  /** Accent color */
  color?: string;
  /** Card title */
  title: string;
  /** Card description */
  description: string;
  /** Icon component (fallback) */
  Icon?: React.ComponentType<{ className?: string }>;
  /** Animation delay */
  delay?: number;
  /** Enable hover interaction */
  interactive?: boolean;
  /** Class name for the 3D canvas container */
  canvasClassName?: string;
  /** Canvas height */
  height?: number;
}

/**
 * Feature card with integrated 3D model
 */
export function Feature3DCard({
  type,
  color = "#16A34A",
  title,
  description,
  Icon,
  delay = 0,
  interactive = true,
  canvasClassName = "w-full h-24 md:h-28",
  height = 112,
}: Feature3DCardProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  // Intersection observer for lazy loading
  useEffect(() => {
    if (!canvasRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "100px", threshold: 0.1 }
    );

    observer.observe(canvasRef.current);
    setHasMounted(true);

    return () => observer.disconnect();
  }, []);

  // Reduced motion check
  const prefersReducedMotion = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className="bg-card rounded-xl p-6 border hover:shadow-lg hover:border-primary/20 transition-all duration-300 group relative overflow-hidden">
      {/* 3D Model Canvas - Lazy loaded */}
      <div
        ref={canvasRef}
        className={`absolute top-4 right-4 ${canvasClassName} opacity-80 transition-opacity duration-500 ${
          isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      >
        {isVisible && hasMounted && (
          <Suspense fallback={null}>
            <Canvas3D
              camera={{ position: [0, 0, 3], fov: 25 }}
              shadows={false}
              dpr={[1, 1.5]}
              gl={{ alpha: true, antialias: true }}
              style={{ width: "100%", height: "100%" }}
            >
              <ambientLight intensity={0.8} />
              <directionalLight position={[2, 3, 2]} intensity={1} />
              <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.3} />

              {prefersReducedMotion ? (
                <FeatureModel type={type} color={color} interactive={false} size={1.2} />
              ) : (
                <AnimatedFeatureModel type={type} color={color} delay={delay} interactive={interactive} size={1.2} />
              )}
            </Canvas3D>
          </Suspense>
        )}

        {/* Fallback icon while loading or reduced motion */}
        {!isVisible && Icon && (
          <div className="w-full h-full flex items-center justify-center text-primary/50">
            <Icon className="h-12 w-12" />
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="relative z-10 pr-32 md:pr-40">
        <h3 className="font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

/**
 * Grid of feature cards with 3D models
 */
interface Feature3DGridProps {
  features: Array<{
    type: Feature3DCardProps["type"];
    title: string;
    description: string;
    color?: string;
    Icon?: React.ComponentType<{ className?: string }>;
  }>;
  className?: string;
}

export function Feature3DGrid({ features, className = "" }: Feature3DGridProps) {
  return (
    <div className={`grid md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
      {features.map((feature, i) => (
        <Feature3DCard
          key={feature.type}
          type={feature.type}
          title={feature.title}
          description={feature.description}
          color={feature.color}
          Icon={feature.Icon}
          delay={i * 0.1}
        />
      ))}
    </div>
  );
}

export default Feature3DCard;