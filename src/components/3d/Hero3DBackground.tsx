"use client";

import { Canvas3D } from "@/components/3d/Canvas3D";
import { AgriField } from "@/components/3d/models/AgriField";
import { ParticleField, LightRays, FloatingShapes } from "@/components/3d/models/ParticleField";
import { MouseParallaxProvider } from "@/components/3d/MouseParallax";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Suspense } from "react";

/**
 * Camera controller with mouse parallax for hero background
 */
function HeroCameraController({ intensity = 0.8 }) {
  const { camera, mouse, size } = useThree();
  const targetPosition = useRef(new THREE.Vector3());
  const currentPosition = useRef(new THREE.Vector3());

  useFrame(() => {
    // Mouse parallax on camera
    targetPosition.x = mouse.x * intensity;
    targetPosition.y = -mouse.y * intensity * 0.6;
    targetPosition.z = 15;

    currentPosition.lerp(targetPosition, 0.03);
    camera.position.lerp(currentPosition, 0.05);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

import { useRef } from "react";

/**
 * Time uniform provider for animated materials
 */
function TimeUniforms() {
  const { clock } = useThree();
  useFrame(() => {
    // Could pass time to custom materials here
  });
  return null;
}

/**
 * Hero 3D Background - Immersive agricultural scene
 */
interface Hero3DBackgroundProps {
  className?: string;
  style?: React.CSSProperties;
  /** Enable mouse parallax */
  parallax?: boolean;
  /** Reduced motion fallback */
  reducedMotion?: boolean;
}

export function Hero3DBackground({
  className = "absolute inset-0 -z-10",
  style,
  parallax = true,
  reducedMotion = false,
}: Hero3DBackgroundProps) {
  return (
    <MouseParallaxProvider options={{ sensitivity: 0.015, smoothness: 0.08, enableMobile: false }}>
      <Canvas3D
        className={className}
        style={style}
        camera={{ position: [0, 3, 15], fov: 45 }}
        shadows={true}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 20, 10]}
            intensity={1.5}
            castShadow
            shadowMapSizeWidth={2048}
            shadowMapSizeHeight={2048}
            shadowCameraNear={1}
            shadowCameraFar={50}
            shadowCameraLeft={-20}
            shadowCameraRight={20}
            shadowCameraTop={20}
            shadowCameraBottom={-20}
          />
          <directionalLight
            position={[-5, 10, -5]}
            intensity={0.4}
            color="#FFD700"
          />
          <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.6} />

          {/* Agricultural field */}
          <AgriField
            width={60}
            depth={60}
            rows={24}
            cropsPerRow={18}
            soilColor="#7A6345"
            cropColor="#2E7D32"
            windSpeed={reducedMotion ? 0 : 0.4}
          />

          {/* Atmospheric particles */}
          <ParticleField
            count={reducedMotion ? 0 : 1500}
            radius={35}
            color="#FFD700"
            speed={0.2}
            size={0.06}
            opacity={0.3}
            floatUp={true}
          />

          {/* Light rays */}
          <LightRays
            count={8}
            radius={30}
            height={25}
            color="#FFF8E7"
            opacity={reducedMotion ? 0 : 0.08}
            rotationSpeed={0.01}
          />

          {/* Floating geometric shapes */}
          <FloatingShapes
            count={reducedMotion ? 0 : 6}
            spread={20}
            colors={["#16A34A", "#84CC16", "#EAB308", "#F97316"]}
            speed={0.15}
          />

          {/* Camera controller */}
          {parallax && !reducedMotion && <HeroCameraController intensity={1.2} />}
        </Suspense>
      </Canvas3D>
    </MouseParallaxProvider>
  );
}

/**
 * Simplified version for mobile/reduced motion
 */
export function Hero3DBackgroundSimple({
  className = "absolute inset-0 -z-10",
  style,
}: { className?: string; style?: React.CSSProperties }) {
  return (
    <Canvas3D
      className={className}
      style={style}
      camera={{ position: [0, 2, 12], fov: 40 }}
      shadows={false}
      dpr={[1, 1.2]}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} intensity={1} />
        <hemisphereLight groundColor="#8B7355" skyColor="#87CEEB" intensity={0.5} />

        <AgriField
          width={40}
          depth={40}
          rows={16}
          cropsPerRow={12}
          soilColor="#7A6345"
          cropColor="#2E7D32"
          windSpeed={0}
        />
      </Suspense>
    </Canvas3D>
  );
}

export default Hero3DBackground;