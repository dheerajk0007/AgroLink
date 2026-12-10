"use client";

import { Canvas3D } from "@/components/3d/Canvas3D";
import { EquipmentCarousel, EquipmentModel } from "@/components/3d/models/EquipmentShowcase";
import { MouseParallaxProvider } from "@/components/3d/MouseParallax";
import { Suspense } from "react";

interface HeroEquipmentCarouselProps {
  className?: string;
  style?: React.CSSProperties;
  /** Selected equipment callback */
  onSelect?: (category: string) => void;
  /** Reduced motion */
  reducedMotion?: boolean;
}

/**
 * Interactive 3D equipment carousel for hero section
 */
export function HeroEquipmentCarousel({
  className = "hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96",
  style,
  onSelect,
  reducedMotion = false,
}: HeroEquipmentCarouselProps) {
  return (
    <MouseParallaxProvider options={{ sensitivity: 0.02, smoothness: 0.1, enableMobile: false }}>
      <Canvas3D
        className={className}
        style={style}
        camera={{ position: [0, 1, 8], fov: 35 }}
        shadows={true}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[3, 5, 3]}
            intensity={1.2}
            castShadow
            shadowMapSizeWidth={1024}
            shadowMapSizeHeight={1024}
          />
          <directionalLight position={[-2, 3, -2]} intensity={0.4} color="#FFD700" />
          <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.3} />

          <EquipmentCarousel
            categories={["tractor", "harvester", "rotavator", "sprayer"]}
            radius={3.5}
            autoRotateSpeed={reducedMotion ? 0 : 0.12}
            parallax={!reducedMotion}
            onSelect={onSelect}
          />

          {/* Ground shadow plane */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -1.2, 0]}
            receiveShadow
          >
            <circleGeometry args={[4, 32]} />
            <meshStandardMaterial
              color="#000000"
              transparent
              opacity={0.15}
              depthWrite={false}
            />
          </mesh>
        </Suspense>
      </Canvas3D>
    </MouseParallaxProvider>
  );
}

/**
 * Single equipment showcase for mobile/fallback
 */
interface HeroSingleEquipmentProps {
  category: "tractor" | "harvester" | "rotavator" | "sprayer" | "seedDrill" | "irrigation";
  className?: string;
  style?: React.CSSProperties;
  label?: string;
  subLabel?: string;
  reducedMotion?: boolean;
}

export function HeroSingleEquipment({
  category = "tractor",
  className = "w-full h-64 md:h-80",
  style,
  label,
  subLabel,
  reducedMotion = false,
}: HeroSingleEquipmentProps) {
  const colors = {
    tractor: "#16A34A",
    harvester: "#CA8A04",
    rotavator: "#F97316",
    sprayer: "#2563EB",
    seedDrill: "#7C3AED",
    irrigation: "#0EA5E9",
  };

  const labels = {
    tractor: "Tractors",
    harvester: "Harvesters",
    rotavator: "Rotavators",
    sprayer: "Sprayers",
    seedDrill: "Seed Drills",
    irrigation: "Irrigation",
  };

  const subLabels = {
    tractor: "50+ models available",
    harvester: "25+ models available",
    rotavator: "30+ models available",
    sprayer: "20+ models available",
    seedDrill: "15+ models available",
    irrigation: "18+ models available",
  };

  return (
    <MouseParallaxProvider options={{ sensitivity: 0.015, smoothness: 0.08, enableMobile: true }}>
      <Canvas3D
        className={className}
        style={style}
        camera={{ position: [0, 0.5, 3.5], fov: 30 }}
        shadows={true}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[2, 4, 2]}
            intensity={1.2}
            castShadow
            shadowMapSizeWidth={1024}
            shadowMapSizeHeight={1024}
          />
          <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.4} />

          <EquipmentModel
            category={category}
            color={colors[category]}
            position={[0, -0.3, 0]}
            rotationSpeed={reducedMotion ? 0 : 0.25}
            parallax={!reducedMotion}
            parallaxIntensity={0.1}
            scale={1.3}
            label={label ?? labels[category]}
            subLabel={subLabel ?? subLabels[category]}
          />

          {/* Contact shadow */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.9, 0]}
            receiveShadow
          >
            <circleGeometry args={[1.5, 32]} />
            <meshStandardMaterial
              color="#000000"
              transparent
              opacity={0.2}
              depthWrite={false}
            />
          </mesh>
        </Suspense>
      </Canvas3D>
    </MouseParallaxProvider>
  );
}

export default HeroEquipmentCarousel;