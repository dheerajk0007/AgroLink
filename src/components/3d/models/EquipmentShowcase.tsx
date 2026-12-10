"use client";

import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { primitive } from "@react-three/fiber";
import { motion } from "framer-motion";

interface EquipmentShowcaseProps {
  /** Equipment category to display */
  category?: "tractor" | "harvester" | "rotavator" | "sprayer" | "seedDrill" | "irrigation";
  /** Accent color */
  color?: string;
  /** Position offset */
  position?: [number, number, number];
  /** Rotation speed */
  rotationSpeed?: number;
  /** Enable mouse parallax */
  parallax?: boolean;
  /** Parallax intensity */
  parallaxIntensity?: number;
  /** Scale */
  scale?: number;
  /** On click handler */
  onClick?: () => void;
  /** Label to show */
  label?: string;
  /** Sub-label */
  subLabel?: string;
}

/**
 * Individual equipment model with hover/click interaction
 */
export function EquipmentModel({
  category = "tractor",
  color = "#16A34A",
  position = [0, 0, 0],
  rotationSpeed = 0.3,
  parallax = true,
  parallaxIntensity = 0.15,
  scale = 1,
  onClick,
  label,
  subLabel,
}: EquipmentShowcaseProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { mouse } = useThree(({ mouse }) => ({ mouse }));
  const [hovered, setHovered] = useRef(false);
  const targetRotation = useRef({ x: 0, y: 0 });
  const currentRotation = useRef({ x: 0, y: 0 });

  // Create equipment geometry based on category
  const equipment = useMemo(() => createEquipment(category, color), [category, color]);

  // Mouse parallax
  useFrame(() => {
    if (parallax && groupRef.current) {
      targetRotation.current.y = -mouse.x * parallaxIntensity;
      targetRotation.current.x = -mouse.y * parallaxIntensity * 0.5;

      currentRotation.current.y += (targetRotation.current.y - currentRotation.current.y) * 0.05;
      currentRotation.current.x += (targetRotation.current.x - currentRotation.current.x) * 0.05;

      groupRef.current.rotation.y = currentRotation.current.y;
      groupRef.current.rotation.x = currentRotation.current.x;
    }
  });

  // Auto rotation when not parallax
  useFrame((state) => {
    if (!parallax && groupRef.current) {
      groupRef.current.rotation.y += rotationSpeed * state.clock.getDelta();
    }
  });

  // Hover animation
  useFrame(() => {
    if (groupRef.current) {
      const targetScale = hovered.current ? 1.05 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onPointerOver={() => { hovered.current = true; }}
      onPointerOut={() => { hovered.current = false; }}
      onClick={onClick}
    >
      <primitive object={equipment} />
      {label && (
        <Html
          position={[0, -1.8, 0]}
          transform
          fullscreen
          distanceFactor={10}
          zIndexRange={[100, 100]}
        >
          <motion.div
            className="text-center pointer-events-none"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-sm font-semibold text-foreground drop-shadow-lg">{label}</div>
            {subLabel && <div className="text-xs text-muted-foreground drop-shadow">{subLabel}</div>}
          </motion.div>
        </Html>
      )}
    </group>
  );
}

/**
 * Creates equipment geometry procedurally
 */
function createEquipment(category: string, color: string): THREE.Group {
  const group = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.4,
    metalness: 0.3,
  });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.6,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: "#1F2937",
    roughness: 0.5,
    metalness: 0.2,
  });
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: "#94A3B8",
    roughness: 0.3,
    metalness: 0.7,
  });

  const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 16);
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.9 });

  function addWheel(x: number, y: number, z: number, radius = 0.35) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.3, 16),
      wheelMaterial
    );
    wheel.position.set(x, y, z);
    wheel.rotation.x = Math.PI / 2;
    wheel.castShadow = true;
    group.add(wheel);
  }

  switch (category) {
    case "tractor": {
      // Main body
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 1), bodyMaterial);
      body.position.set(0, 0.55, 0);
      body.castShadow = true;
      group.add(body);

      // Cab
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.9), glassMaterial);
      cab.position.set(-0.35, 1.15, 0);
      cab.castShadow = true;
      group.add(cab);

      // Engine hood
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.7), darkMaterial);
      hood.position.set(0.75, 0.5, 0);
      hood.castShadow = true;
      group.add(hood);

      // Wheels
      addWheel(0.6, 0, 0.55, 0.32);
      addWheel(0.6, 0, -0.55, 0.32);
      addWheel(-0.55, 0.1, 0.62, 0.5);
      addWheel(-0.55, 0.1, -0.62, 0.5);
      break;
    }

    case "harvester": {
      const body = new THREE.Mesh(new THREE.BoxGeometry(2, 0.9, 1.1), bodyMaterial);
      body.position.set(0, 0.6, 0);
      body.castShadow = true;
      group.add(body);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.9), glassMaterial);
      cab.position.set(0.2, 1.35, 0);
      cab.castShadow = true;
      group.add(cab);

      const header = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 1.3), darkMaterial);
      header.position.set(-1.15, 0.45, 0);
      header.castShadow = true;
      group.add(header);

      addWheel(0.7, -0.1, 0.65, 0.55);
      addWheel(0.7, -0.1, -0.65, 0.55);
      addWheel(-0.6, -0.1, 0.65, 0.55);
      addWheel(-0.6, -0.1, -0.65, 0.55);
      break;
    }

    case "rotavator": {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.5), bodyMaterial);
      frame.position.set(0, 0.55, 0.2);
      frame.castShadow = true;
      group.add(frame);

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 1.3, 16),
        darkMaterial
      );
      shaft.position.set(0, 0.35, -0.35);
      shaft.rotation.z = Math.PI / 2;
      shaft.castShadow = true;
      group.add(shaft);

      // Blades
      for (let i = 0; i < 6; i++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.4, 0.4),
          metalMaterial
        );
        blade.position.set(-0.55 + i * 0.22, 0.35, -0.35);
        blade.castShadow = true;
        group.add(blade);
      }

      addWheel(0.55, 0, 0.6, 0.3);
      addWheel(0.55, 0, -0.6, 0.3);
      break;
    }

    case "sprayer": {
      const tank = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 20), bodyMaterial);
      tank.position.set(0, 0.6, 0);
      tank.castShadow = true;
      group.add(tank);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 0.6), darkMaterial);
      frame.position.set(0, 0.15, 0);
      frame.castShadow = true;
      group.add(frame);

      const boom = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8),
        metalMaterial
      );
      boom.position.set(0.85, 0.55, 0);
      boom.rotation.z = Math.PI / 2;
      boom.castShadow = true;
      group.add(boom);

      addWheel(0.55, -0.1, 0.32, 0.26);
      addWheel(0.55, -0.1, -0.32, 0.26);
      addWheel(-0.55, -0.1, 0.32, 0.26);
      addWheel(-0.55, -0.1, -0.32, 0.26);
      break;
    }

    case "seedDrill": {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.55), bodyMaterial);
      box.position.set(0, 0.75, 0);
      box.castShadow = true;
      group.add(box);

      for (let i = 0; i < 5; i++) {
        const coulter = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.35, 8),
          darkMaterial
        );
        coulter.position.set(-0.55 + i * 0.28, 0.25, 0);
        coulter.castShadow = true;
        group.add(coulter);
      }

      addWheel(0.6, 0, 0.45, 0.28);
      addWheel(0.6, 0, -0.45, 0.28);
      addWheel(-0.6, 0, 0.45, 0.28);
      addWheel(-0.6, 0, -0.45, 0.28);
      break;
    }

    case "irrigation": {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.8), darkMaterial);
      base.position.set(0, 0.4, 0);
      base.castShadow = true;
      group.add(base);

      const pump = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.5, 24),
        bodyMaterial
      );
      pump.position.set(0, 0.85, 0);
      pump.rotation.x = Math.PI / 2;
      pump.castShadow = true;
      group.add(pump);

      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.6, 16),
        metalMaterial
      );
      pipe.position.set(0.7, 0.85, 0);
      pipe.rotation.z = Math.PI / 2;
      pipe.castShadow = true;
      group.add(pipe);

      // Legs
      [[-0.4, 0, 0.3], [0.4, 0, 0.3], [-0.4, 0, -0.3], [0.4, 0, -0.3]].forEach(([x, y, z], i) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.12), darkMaterial);
        leg.position.set(x, y, z);
        leg.castShadow = true;
        group.add(leg);
      });
      break;
    }

    default: {
      // Default tractor
      return createEquipment("tractor", color);
    }
  }

  return group;
}

/**
 * Carousel of equipment models for hero section
 */
interface EquipmentCarouselProps {
  /** Equipment categories to show */
  categories?: EquipmentShowcaseProps["category"][];
  /** Radius of carousel */
  radius?: number;
  /** Auto rotation speed */
  autoRotateSpeed?: number;
  /** Enable mouse parallax on whole carousel */
  parallax?: boolean;
  /** On equipment click */
  onSelect?: (category: string) => void;
}

export function EquipmentCarousel({
  categories = ["tractor", "harvester", "rotavator", "sprayer"],
  radius = 4,
  autoRotateSpeed = 0.15,
  parallax = true,
  onSelect,
}: EquipmentCarouselProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { mouse } = useThree(({ mouse }) => ({ mouse }));
  const [hoveredIndex, setHoveredIndex] = useRef(-1);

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
    tractor: "50+ models",
    harvester: "25+ models",
    rotavator: "30+ models",
    sprayer: "20+ models",
    seedDrill: "15+ models",
    irrigation: "18+ models",
  };

  // Auto rotation
  useFrame((state) => {
    if (groupRef.current && hoveredIndex.current === -1) {
      groupRef.current.rotation.y += autoRotateSpeed * state.clock.getDelta();
    }
  });

  // Mouse parallax on whole carousel
  useFrame(() => {
    if (parallax && groupRef.current) {
      groupRef.current.rotation.x = -mouse.y * 0.05;
      groupRef.current.rotation.z = mouse.x * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      {categories.map((category, i) => {
        const angle = (i / categories.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        return (
          <EquipmentModel
            key={category}
            category={category}
            color={colors[category as keyof typeof colors]}
            position={[x, 0, z]}
            rotationSpeed={0}
            parallax={false}
            scale={1.2}
            label={labels[category as keyof typeof labels]}
            subLabel={subLabels[category as keyof typeof labels]}
            onClick={() => onSelect?.(category)}
            onPointerOver={() => { hoveredIndex.current = i; }}
            onPointerOut={() => { hoveredIndex.current = -1; }}
          />
        );
      })}
    </group>
  );
}

export default EquipmentShowcase;