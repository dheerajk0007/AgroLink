"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { primitive } from "@react-three/fiber";

interface StepModelProps {
  /** Step number (1-4) */
  step: number;
  /** Accent color */
  color?: string;
  /** Animation progress (0-1) */
  progress?: number;
  /** Size */
  size?: number;
}

/**
 * 3D models for each How It Works step
 */
export function StepModel({
  step,
  color = "#16A34A",
  progress = 1,
  size = 1,
}: StepModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  const model = useMemo(() => createStepModel(step, color), [step, color]);

  // Build animation based on progress
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.scale.setScalar(size * progress);
      groupRef.current.rotation.y = (1 - progress) * Math.PI * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={model} />
    </group>
  );
}

/**
 * Creates step-specific 3D model
 */
function createStepModel(step: number, color: string): THREE.Group {
  const group = new THREE.Group();
  const mainMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.25,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.8,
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
  const successMaterial = new THREE.MeshStandardMaterial({
    color: "#16A34A",
    roughness: 0.3,
    metalness: 0.2,
    emissive: "#16A34A",
    emissiveIntensity: 0.2,
  });

  switch (step) {
    case 1: {
      // Step 1: Sign Up & Choose Role - User cards with role badges
      const cardGroup = new THREE.Group();

      // Three role cards fanned out
      const roles = ["farmer", "worker", "owner"];
      const roleColors = {
        farmer: "#16A34A",
        worker: "#2563EB",
        owner: "#F97316",
      };

      roles.forEach((role, i) => {
        const card = new THREE.Group();
        const angle = (i - 1) * 0.4;

        // Card base
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.7, 0.05),
          new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 })
        );
        base.position.set(0, 0, 0);
        base.castShadow = true;
        card.add(base);

        // Role icon area
        const iconBg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 0.04, 8),
          new THREE.MeshStandardMaterial({ color: roleColors[role as keyof typeof roleColors] })
        );
        iconBg.position.set(0, 0.22, 0.05);
        card.add(iconBg);

        // Icon shape
        let iconShape: THREE.Mesh;
        if (role === "farmer") {
          iconShape = new THREE.Mesh(
            new THREE.ConeGeometry(0.08, 0.2, 8),
            accentMaterial
          );
          iconShape.rotation.x = Math.PI;
        } else if (role === "worker") {
          iconShape = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.18, 0.04),
            accentMaterial
          );
          // Add small head
          const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.05, 8, 8),
            new THREE.MeshStandardMaterial({ color: "#F5D0A9" })
          );
          head.position.set(0, 0.14, 0);
          card.add(head);
        } else {
          iconShape = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.08, 0.1),
            accentMaterial
          );
        }
        iconShape.position.set(0, 0.15, 0.07);
        card.add(iconShape);

        card.rotation.y = angle;
        card.position.x = i * 0.6 - 0.6;
        cardGroup.add(card);
      });

      group.add(cardGroup);
      break;
    }

    case 2: {
      // Step 2: Browse & Book - Search interface with equipment cards
      const browseGroup = new THREE.Group();

      // Search bar
      const searchBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.12, 0.06),
        new THREE.MeshStandardMaterial({ color: "#F3F4F6", roughness: 0.1 })
      );
      searchBar.position.set(0, 0.5, 0);
      browseGroup.add(searchBar);

      // Search icon
      const searchIcon = new THREE.Mesh(
        new THREE.TorusGeometry(0.04, 0.015, 8, 16),
        darkMaterial
      );
      searchIcon.position.set(-0.45, 0.5, 0.05);
      searchIcon.rotation.x = Math.PI / 2;
      browseGroup.add(searchIcon);

      // Equipment cards below
      for (let i = 0; i < 3; i++) {
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.35, 0.25, 0.05),
          new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 })
        );
        card.position.set((i - 1) * 0.4, 0.15, 0);
        card.castShadow = true;
        browseGroup.add(card);

        // Mini equipment on card
        const equip = new THREE.Mesh(
          new THREE.BoxGeometry(0.15, 0.1, 0.1),
          mainMaterial
        );
        equip.position.set((i - 1) * 0.4, 0.2, 0.06);
        browseGroup.add(equip);
      }

      // Arrow indicating flow
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.2, 4),
        mainMaterial
      );
      arrow.position.set(0, -0.3, 0);
      arrow.rotation.x = Math.PI;
      browseGroup.add(arrow);

      group.add(browseGroup);
      break;
    }

    case 3: {
      // Step 3: Track & Manage - Dashboard with charts
      const dashGroup = new THREE.Group();

      // Dashboard panels
      const panels = [
        { w: 0.5, h: 0.3, x: -0.55, y: 0.2, color: "#16A34A" },
        { w: 0.5, h: 0.3, x: 0.05, y: 0.2, color: "#2563EB" },
        { w: 0.5, h: 0.25, x: -0.55, y: -0.15, color: "#F97316" },
        { w: 0.5, h: 0.25, x: 0.05, y: -0.15, color: "#7C3AED" },
      ];

      panels.forEach((p) => {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(p.w, p.h, 0.05),
          new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.15 })
        );
        panel.position.set(p.x, p.y, 0);
        panel.castShadow = true;
        dashGroup.add(panel);

        // Chart bars inside
        for (let i = 0; i < 4; i++) {
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, Math.random() * p.h * 0.8, 0.03),
            new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.3 })
          );
          bar.position.set(
            p.x - p.w / 2 + 0.08 + i * 0.12,
            p.y - p.h / 2 + bar.geometry.parameters.height / 2,
            0.06
          );
          dashGroup.add(bar);
        }
      });

      // Central tracking device
      const device = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.4, 0.08),
        new THREE.MeshStandardMaterial({ color: "#1F2937", roughness: 0.2 })
      );
      device.position.set(0, -0.45, 0);
      device.castShadow = true;
      dashGroup.add(device);

      // Screen
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.3, 0.02),
        new THREE.MeshStandardMaterial({ color: "#16A34A", roughness: 0.1, emissive: "#16A34A", emissiveIntensity: 0.3 })
      );
      screen.position.set(0, -0.45, 0.06);
      dashGroup.add(screen);

      group.add(dashGroup);
      break;
    }

    case 4: {
      // Step 4: Admin Oversight - Control center with shield
      const adminGroup = new THREE.Group();

      // Central shield
      const shieldGroup = new THREE.Group();
      const shieldShape = new THREE.Shape();
      shieldShape.moveTo(0, 0.3);
      shieldShape.bezierCurveTo(0.25, 0.2, 0.25, -0.1, 0, -0.3);
      shieldShape.bezierCurveTo(-0.25, -0.1, -0.25, 0.2, 0, 0.3);
      const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, { depth: 0.06, bevelEnabled: false });
      const shield = new THREE.Mesh(shieldGeo, new THREE.MeshStandardMaterial({
        color: "#7C3AED",
        roughness: 0.2,
        metalness: 0.4,
        emissive: "#7C3AED",
        emissiveIntensity: 0.15,
      }));
      shield.position.set(0, 0, -0.03);
      shield.castShadow = true;
      shieldGroup.add(shield);

      // Checkmark on shield
      const checkGeo = new THREE.BufferGeometry();
      const checkPoints = [
        new THREE.Vector3(-0.08, -0.05, 0.05),
        new THREE.Vector3(-0.01, 0.05, 0.05),
        new THREE.Vector3(0.1, -0.1, 0.05),
      ];
      checkGeo.setFromPoints(checkPoints);
      const checkLine = new THREE.Line(
        checkGeo,
        new THREE.LineBasicMaterial({ color: "#FFFFFF", linewidth: 3 })
      );
      shieldGroup.add(checkLine);

      adminGroup.add(shieldGroup);

      // Monitoring screens around
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const radius = 0.7;
        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 0.18, 0.04),
          new THREE.MeshStandardMaterial({ color: "#1F2937", roughness: 0.2 })
        );
        screen.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.5 - 0.1, 0);
        screen.lookAt(0, 0, 0);
        screen.castShadow = true;
        adminGroup.add(screen);

        // Data on screen
        const data = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.02, 0.02),
          new THREE.MeshStandardMaterial({ color: "#16A34A", emissive: "#16A34A", emissiveIntensity: 0.5 })
        );
        data.position.copy(screen.position);
        data.position.z += 0.05;
        adminGroup.add(data);
      }

      // Connecting lines from shield to screens
      const lineMat = new THREE.LineBasicMaterial({ color: "#7C3AED", transparent: true, opacity: 0.4 });
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const radius = 0.7;
        const points = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(Math.cos(angle) * radius * 0.6, Math.sin(angle) * radius * 0.6 * 0.5 - 0.1, 0),
        ];
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geo, lineMat);
        adminGroup.add(line);
      }

      group.add(adminGroup);
      break;
    }

    default: {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), mainMaterial);
      group.add(cube);
    }
  }

  return group;
}

/**
 * Animated step model with scroll-triggered build animation
 */
export function AnimatedStepModel({
  step,
  color = "#16A34A",
  scrollProgress = 0,
  ...props
}: StepModelProps & { scrollProgress: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const modelRef = useRef<THREE.Group>(null);

  // Build animation: elements appear sequentially based on scroll
  useFrame(() => {
    if (groupRef.current && modelRef.current) {
      const progress = Math.max(0, Math.min(1, scrollProgress * 2 - 0.5));
      const eased = 1 - Math.pow(1 - progress, 3);

      groupRef.current.scale.setScalar(eased);
      groupRef.current.rotation.y = (1 - eased) * Math.PI * 0.3;

      // Animate children
      modelRef.current.children.forEach((child, i) => {
        const childProgress = Math.max(0, Math.min(1, progress * 2 - i * 0.15));
        const childEased = 1 - Math.pow(1 - childProgress, 3);
        child.scale.setScalar(childEased);
        child.position.y += (1 - childEased) * 0.3;
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.opacity = childEased;
              mat.transparent = true;
            }
          });
        }
      });
    }
  });

  return (
    <group ref={groupRef} scale={0}>
      <group ref={modelRef}>
        <StepModel step={step} color={color} {...props} />
      </group>
    </group>
  );
}

/**
 * Connecting path between steps
 */
export function StepConnector({
  fromStep,
  toStep,
  color = "#16A34A",
  progress = 1,
}: {
  fromStep: number;
  toStep: number;
  color?: string;
  progress?: number;
}) {
  const curve = useMemo(() => {
    // Create a curved path between steps
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1, 0.2, 0),
      new THREE.Vector3(2, 0, 0),
    ];
    return new THREE.CatmullRomCurve3(points);
  }, []);

  const tubeGeo = useMemo(() =>
    new THREE.TubeGeometry(curve, 20, 0.02, 8, false),
  []);

  const material = useMemo(() =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.3,
      metalness: 0.3,
      transparent: true,
      opacity: 0.5 * progress,
    }),
    [color, progress]
  );

  // Animate flow along path
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material = material;
    }
  });

  return <primitive ref={meshRef} geometry={tubeGeo} material={material} scale={progress} />;
}

export default StepModel;