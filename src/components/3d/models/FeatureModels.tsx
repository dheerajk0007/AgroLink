"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { primitive } from "@react-three/fiber";

interface FeatureModelProps {
  /** Feature type */
  type: "equipment" | "workers" | "booking" | "payments" | "weather" | "ai" | "reviews" | "analytics";
  /** Accent color */
  color?: string;
  /** Enable interaction */
  interactive?: boolean;
  /** Size */
  size?: number;
}

/**
 * 3D models for each feature card
 */
export function FeatureModel({
  type,
  color = "#16A34A",
  interactive = true,
  size = 1,
}: FeatureModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useRef(false);

  const model = useMemo(() => createFeatureModel(type, color), [type, color]);

  // Idle animation
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime();
      groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.3;
      groupRef.current.rotation.x = Math.cos(time * 0.2) * 0.1;
    }
  });

  // Hover scale
  useFrame(() => {
    if (groupRef.current) {
      const targetScale = hovered.current ? 1.15 : 1;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale) * size,
        0.1
      );
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => interactive && setHovered(true)}
      onPointerOut={() => interactive && setHovered(false)}
    >
      <primitive object={model} scale={size} />
    </group>
  );
}

/**
 * Creates a feature-specific 3D model
 */
function createFeatureModel(type: string, color: string): THREE.Group {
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
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: "#1F2937",
    roughness: 0.5,
    metalness: 0.2,
  });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.6,
  });

  switch (type) {
    case "equipment": {
      // Mini tractor
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.5), mainMaterial);
      body.position.set(0, 0.3, 0);
      body.castShadow = true;
      group.add(body);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.45), glassMaterial);
      cab.position.set(-0.15, 0.65, 0);
      cab.castShadow = true;
      group.add(cab);

      const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.15, 12);
      const wheelMat = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.9 });
      [[0.3, 0.1, 0.25], [0.3, 0.1, -0.25], [-0.3, 0.15, 0.3], [-0.3, 0.15, -0.3]].forEach(([x, y, z]) => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(x, y, z);
        wheel.rotation.x = Math.PI / 2;
        wheel.castShadow = true;
        group.add(wheel);
      });
      break;
    }

    case "workers": {
      // Two small human figures
      for (let i = 0; i < 2; i++) {
        const figure = new THREE.Group();
        const offset = (i - 0.5) * 0.5;

        // Body
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.35, 4, 8), mainMaterial);
        body.position.set(offset, 0.4, 0);
        body.castShadow = true;
        figure.add(body);

        // Head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshStandardMaterial({ color: "#F5D0A9" }));
        head.position.set(offset, 0.72, 0);
        head.castShadow = true;
        figure.add(head);

        // Hat
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.04, 12), darkMaterial);
        hat.position.set(offset, 0.78, 0);
        figure.add(hat);

        group.add(figure);
      }
      break;
    }

    case "booking": {
      // Calendar with checkmark
      const calBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.08), mainMaterial);
      calBase.position.set(0, 0, 0);
      calBase.castShadow = true;
      group.add(calBase);

      // Header
      const header = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.1), accentMaterial);
      header.position.set(0, 0.28, 0);
      group.add(header);

      // Checkmark (as a 3D shape)
      const checkGroup = new THREE.Group();
      const checkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.15, -0.05, 0.1),
        new THREE.Vector3(-0.02, 0.08, 0.1),
        new THREE.Vector3(0.18, -0.12, 0.1),
      ]);
      const checkGeo = new THREE.TubeGeometry(checkCurve, 20, 0.02, 8, false);
      const checkMat = new THREE.MeshStandardMaterial({ color: "#16A34A", roughness: 0.2 });
      const check = new THREE.Mesh(checkGeo, checkMat);
      checkGroup.add(check);
      group.add(checkGroup);
      break;
    }

    case "payments": {
      // Credit card with chip
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.05), mainMaterial);
      card.position.set(0, 0, 0);
      card.castShadow = true;
      group.add(card);

      // Chip
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.03), new THREE.MeshStandardMaterial({
        color: "#FBBF24", roughness: 0.1, metalness: 0.8
      }));
      chip.position.set(-0.25, 0.1, 0.05);
      group.add(chip);

      // Magnetic stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.02), darkMaterial);
      stripe.position.set(0, -0.18, 0.04);
      group.add(stripe);

      // Card numbers (small boxes)
      for (let i = 0; i < 4; i++) {
        const num = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.02), accentMaterial);
        num.position.set(-0.3 + i * 0.2, -0.02, 0.04);
        group.add(num);
      }
      break;
    }

    case "weather": {
      // Sun with clouds
      const sunGroup = new THREE.Group();

      // Sun
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 16, 16),
        new THREE.MeshStandardMaterial({
          color: "#FBBF24",
          roughness: 0.3,
          metalness: 0.1,
          emissive: "#FBBF24",
          emissiveIntensity: 0.3,
        })
      );
      sun.position.set(0.2, 0.2, 0);
      sunGroup.add(sun);

      // Sun rays
      for (let i = 0; i < 8; i++) {
        const ray = new THREE.Mesh(
          new THREE.ConeGeometry(0.02, 0.25, 4),
          new THREE.MeshStandardMaterial({
            color: "#FBBF24",
            transparent: true,
            opacity: 0.5,
            roughness: 0.5,
          })
        );
        ray.position.set(0.2, 0.2, 0);
        ray.rotation.z = (i / 8) * Math.PI * 2;
        ray.rotation.x = Math.PI / 2;
        sunGroup.add(ray);
      }

      // Cloud
      const cloudGroup = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({
        color: "#FFFFFF",
        roughness: 0.9,
        transparent: true,
        opacity: 0.9,
      });
      [[-0.4, 0.1, 0], [-0.2, 0.15, 0], [0, 0.1, 0], [-0.2, -0.05, 0]].forEach(([x, y, z]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), cloudMat);
        puff.position.set(x, y, z);
        cloudGroup.add(puff);
      });
      cloudGroup.position.set(-0.3, 0.3, -0.2);
      sunGroup.add(cloudGroup);

      group.add(sunGroup);
      break;
    }

    case "ai": {
      // Brain/neural network representation
      const brainGroup = new THREE.Group();

      // Nodes
      const nodes: THREE.Vector3[] = [];
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const radius = 0.3 + (i % 2) * 0.15;
        nodes.push(new THREE.Vector3(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 0.3,
          Math.sin(angle) * radius
        ));
      }

      const nodeMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.3,
        metalness: 0.3,
        emissive: color,
        emissiveIntensity: 0.2,
      });

      nodes.forEach((pos, i) => {
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), nodeMat);
        node.position.copy(pos);
        node.userData = { initialPos: pos.clone(), index: i };
        brainGroup.add(node);
      })

      // Connections (lines)
      const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (Math.random() > 0.7) {
            const points = [nodes[i], nodes[j]];
            const geo = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geo, lineMat);
            brainGroup.add(line);
          }
        }
      }

      // Animate nodes
      brainGroup.userData.nodes = brainGroup.children.filter(c => c instanceof THREE.Mesh);
      brainGroup.userData.time = 0;

      group.add(brainGroup);
      break;
    }

    case "reviews": {
      // Star rating
      const starGroup = new THREE.Group();
      const starGeo = new THREE.BufferGeometry();
      const starVertices: number[] = [];
      // 5-pointed star
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        starVertices.push(Math.cos(angle) * 0.15, Math.sin(angle) * 0.15, 0);
        const innerAngle = angle + Math.PI / 5;
        starVertices.push(Math.cos(innerAngle) * 0.06, Math.sin(innerAngle) * 0.06, 0);
      }
      starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starVertices, 3));

      const starMat = new THREE.MeshStandardMaterial({
        color: "#FBBF24",
        roughness: 0.2,
        metalness: 0.5,
        side: THREE.DoubleSide,
      });

      for (let i = 0; i < 5; i++) {
        const star = new THREE.Mesh(starGeo, starMat);
        star.position.set((i - 2) * 0.22, 0, 0);
        star.rotation.z = Math.random() * 0.2 - 0.1;
        starGroup.add(star);
      }

      group.add(starGroup);
      break;
    }

    case "analytics": {
      // Bar chart
      const chartGroup = new THREE.Group();
      const values = [0.3, 0.6, 0.45, 0.8, 0.55, 0.7];

      values.forEach((val, i) => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, val, 0.12),
          new THREE.MeshStandardMaterial({
            color: i === 3 ? "#FBBF24" : color,
            roughness: 0.3,
            metalness: 0.2,
            emissive: i === 3 ? "#FBBF24" : color,
            emissiveIntensity: i === 3 ? 0.2 : 0,
          })
        );
        bar.position.set((i - 2.5) * 0.18, val / 2 - 0.2, 0);
        bar.castShadow = true;
        bar.userData = { targetHeight: val, index: i };
        chartGroup.add(bar);
      });

      // Animate bars
      chartGroup.userData.bars = chartGroup.children;
      chartGroup.userData.time = 0;

      group.add(chartGroup);
      break;
    }

    default: {
      // Default cube
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), mainMaterial);
      group.add(cube);
    }
  }

  return group;
}

/**
 * Animated Feature Model with entrance animation
 */
export function AnimatedFeatureModel({
  type,
  color = "#16A34A",
  delay = 0,
  ...props
}: FeatureModelProps & { delay?: number }) {
  const [visible, setVisible] = useRef(false);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!visible.current && state.clock.getElapsedTime() > delay) {
      visible.current = true;
    }

    if (visible.current && groupRef.current) {
      const progress = Math.min(1, (state.clock.getElapsedTime() - delay) * 2);
      const eased = 1 - Math.pow(1 - progress, 3);
      groupRef.current.scale.setScalar(eased);
      groupRef.current.rotation.y = (1 - eased) * Math.PI;
    }
  });

  return (
    <group ref={groupRef} scale={0}>
      <FeatureModel type={type} color={color} {...props} />
    </group>
  );
}

export default FeatureModel;