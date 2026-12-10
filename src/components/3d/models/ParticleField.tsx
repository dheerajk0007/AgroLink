"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { primitive } from "@react-three/fiber";

interface ParticleFieldProps {
  /** Number of particles */
  count?: number;
  /** Field dimensions */
  radius?: number;
  /** Particle color */
  color?: string;
  /** Animation speed */
  speed?: number;
  /** Particle size */
  size?: number;
  /** Opacity */
  opacity?: number;
  /** Whether particles should float up */
  floatUp?: boolean;
}

/**
 * Atmospheric particle field (dust, pollen, light rays)
 */
export function ParticleField({
  count = 2000,
  radius = 30,
  color = "#FFD700",
  speed = 0.3,
  size = 0.08,
  opacity = 0.4,
  floatUp = true,
}: ParticleFieldProps) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const velocities = new Float32Array(count * 3);
    const initialPositions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Spherical distribution
      const r = Math.pow(Math.random(), 0.33) * radius;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      initialPositions[i * 3] = x;
      initialPositions[i * 3 + 1] = y;
      initialPositions[i * 3 + 2] = z;

      sizes[i] = size * (0.5 + Math.random() * 1.5);
      alphas[i] = opacity * (0.3 + Math.random() * 0.7);

      // Random velocity
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = floatUp ? Math.random() * 0.01 : (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("alpha", new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute("velocity", new THREE.BufferAttribute(velocities, 3));
    geo.setAttribute("initialPosition", new THREE.BufferAttribute(initialPositions, 3));

    return geo;
  }, [count, radius, size, opacity, floatUp]);

  const material = useMemo(() =>
    new THREE.PointsMaterial({
      color,
      size: 1,
      transparent: true,
      opacity: 1,
      vertexColors: false,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    [color]
  );

  const pointsRef = useRef<THREE.Points>(null);

  // Custom shader material for better control
  const shaderMaterial = useMemo(() =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uSize: { value: size },
        uOpacity: { value: opacity },
      },
      vertexShader: `
        attribute float size;
        attribute float alpha;
        attribute vec3 velocity;
        attribute vec3 initialPosition;
        uniform float uTime;
        uniform float uSize;
        uniform float uOpacity;
        varying float vAlpha;
        varying float vSize;
        void main() {
          vec3 pos = position;
          // Float up and sway
          pos.y += velocity.y * uTime * 50.0;
          pos.x += sin(uTime * 0.5 + initialPosition.z * 0.1) * 0.5;
          pos.z += cos(uTime * 0.3 + initialPosition.x * 0.1) * 0.5;
          
          // Reset when out of bounds
          if (pos.y > 30.0) pos.y = -30.0;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * uSize * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
          vAlpha = alpha;
          vSize = size;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        varying float vSize;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.0, dist) * vAlpha * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    [color, size, opacity]
  );

  // Update time uniform
  useFrame((state) => {
    if (shaderMaterial.uniforms.uTime) {
      shaderMaterial.uniforms.uTime.value = state.clock.getElapsedTime() * speed;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} material={shaderMaterial} />
  );
}

/**
 * Light rays / god rays effect
 */
export function LightRays({
  count = 12,
  radius = 25,
  height = 20,
  color = "#FFF8E7",
  opacity = 0.15,
  rotationSpeed = 0.02,
}: {
  count?: number;
  radius?: number;
  height?: number;
  color?: string;
  opacity?: number;
  rotationSpeed?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const cones = useMemo(() => {
    const cones: THREE.Mesh[] = [];
    const geometry = new THREE.ConeGeometry(radius, height, 8, 1, true);
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.BackSide,
      depthWrite: false,
    });

    for (let i = 0; i < count; i++) {
      const cone = new THREE.Mesh(geometry, material);
      cone.rotation.x = -Math.PI / 2;
      cone.rotation.y = (i / count) * Math.PI * 2;
      cone.position.y = -height * 0.3;
      cones.push(cone);
    }
    return cones;
  }, [count, radius, height, color, opacity]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += rotationSpeed * state.clock.getDelta();
    }
  });

  return (
    <group ref={groupRef}>
      {cones.map((cone, i) => (
        <primitive key={i} object={cone} />
      ))}
    </group>
  );
}

/**
 * Floating geometric shapes for ambient decoration
 */
export function FloatingShapes({
  count = 8,
  spread = 15,
  colors = ["#16A34A", "#84CC16", "#EAB308", "#F97316"],
  speed = 0.2,
}: {
  count?: number;
  spread?: number;
  colors?: string[];
  speed?: number;
}) {
  const shapesRef = useRef<THREE.Group>(null);
  const geometries = useMemo(() => [
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.TetrahedronGeometry(0.4, 0),
    new THREE.IcosahedronGeometry(0.45, 0),
    new THREE.BoxGeometry(0.6, 0.6, 0.6),
  ], []);

  const shapes = useMemo(() => {
    const shapes: THREE.Mesh[] = [];
    for (let i = 0; i < count; i++) {
      const geometry = geometries[Math.floor(Math.random() * geometries.length)];
      const material = new THREE.MeshStandardMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        roughness: 0.3,
        metalness: 0.4,
        transparent: true,
        opacity: 0.6,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        (Math.random() - 0.5) * spread * 2,
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * spread * 2
      );
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      mesh.userData = {
        initialPosition: mesh.position.clone(),
        rotationSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5
        ),
        floatOffset: Math.random() * Math.PI * 2,
        floatSpeed: 0.3 + Math.random() * 0.4,
      };
      shapes.push(mesh);
    }
    return shapes;
  }, [count, spread, colors, geometries]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime() * speed;
    shapes.forEach((shape) => {
      const data = shape.userData;
      // Float up/down
      shape.position.y = data.initialPosition.y + Math.sin(time * data.floatSpeed + data.floatOffset) * 0.8;
      // Gentle rotation
      shape.rotation.x += data.rotationSpeed.x * state.clock.getDelta();
      shape.rotation.y += data.rotationSpeed.y * state.clock.getDelta();
      shape.rotation.z += data.rotationSpeed.z * state.clock.getDelta();
      // Slow orbit
      const orbitRadius = data.initialPosition.length() * 0.1;
      shape.position.x = data.initialPosition.x + Math.cos(time * 0.2 + data.floatOffset) * orbitRadius;
      shape.position.z = data.initialPosition.z + Math.sin(time * 0.2 + data.floatOffset) * orbitRadius;
    });
  });

  return (
    <group ref={shapesRef}>
      {shapes.map((shape, i) => (
        <primitive key={i} object={shape} />
      ))}
    </group>
  );
}

export default ParticleField;