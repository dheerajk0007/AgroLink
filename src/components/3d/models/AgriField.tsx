"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface AgriFieldProps {
  /** Field dimensions */
  width?: number;
  depth?: number;
  /** Number of crop rows */
  rows?: number;
  /** Number of crops per row */
  cropsPerRow?: number;
  /** Base color for soil */
  soilColor?: string;
  /** Crop color */
  cropColor?: string;
  /** Animation speed */
  windSpeed?: number;
  /** Time uniform for wind animation */
  time?: number;
}

/**
 * Procedural agricultural field with crops and terrain variation
 */
export function AgriField({
  width = 50,
  depth = 50,
  rows = 20,
  cropsPerRow = 15,
  soilColor = "#8B7355",
  cropColor = "#2E7D32",
  windSpeed = 0.5,
  time = 0,
}: AgriFieldProps) {
  const soilGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(width, depth, 50, 50);
    const position = geometry.attributes.position;

    // Add subtle terrain variation
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      // Perlin-like noise using sine waves
      const noise = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 0.15 +
        Math.sin(x * 0.05 + time) * Math.cos(y * 0.05) * 0.05;
      position.setZ(i, noise);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [width, depth, time]);

  const soilMaterial = useMemo(() =>
    new THREE.MeshStandardMaterial({
      color: soilColor,
      roughness: 0.9,
      metalness: 0.05,
    }),
    [soilColor]
  );

  // Generate crop positions
  const cropPositions = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const rowSpacing = depth / (rows + 1);
    const cropSpacing = width / (cropsPerRow + 1);

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cropsPerRow; c++) {
        const x = -width / 2 + c * cropSpacing + (Math.random() - 0.5) * 0.3;
        const z = -depth / 2 + r * rowSpacing + (Math.random() - 0.5) * 0.2;
        // Get terrain height at this position
        const noise = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.15;
        positions.push(new THREE.Vector3(x, noise + 0.02, z));
      }
    }
    return positions;
  }, [width, depth, rows, cropsPerRow, time]);

  return (
    <group>
      {/* Soil plane */}
      <Mesh
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={soilGeometry}
        material={soilMaterial}
        receiveShadow
      />

      {/* Crops - instanced for performance */}
      <CropField
        positions={cropPositions}
        color={cropColor}
        windSpeed={windSpeed}
        time={time}
      />
    </group>
  );
}

/**
 * Instanced crop mesh for performance
 */
function CropField({
  positions,
  color,
  windSpeed,
  time,
}: {
  positions: THREE.Vector3[];
  color: string;
  windSpeed: number;
  time: number;
}) {
  const count = positions.length;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => {
    // Simple crop geometry - 3 crossed planes for a plant
    const geo = new THREE.BufferGeometry();
    const vertices = [
      // Plane 1
      -0.15, 0, 0,  0.15, 0, 0,  0, 0.5, 0,
      // Plane 2 (rotated 60 deg)
      -0.15, 0, 0,  0.15, 0, 0,  0, 0.5, 0,
      // Plane 3 (rotated 120 deg)
      -0.15, 0, 0,  0.15, 0, 0,  0, 0.5, 0,
    ];
    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const material = useMemo(() =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.7,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.1,
    }),
    [color]
  );

  // Instanced mesh for performance
  const meshRef = useMemo(() => new THREE.InstancedMesh(geometry, material, count), [geometry, material, count]);

  // Set initial matrices
  useMemo(() => {
    positions.forEach((pos, i) => {
      dummy.position.copy(pos);
      // Random rotation for variety
      dummy.rotation.y = Math.random() * Math.PI * 2;
      // Random scale
      const scale = 0.8 + Math.random() * 0.4;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.setMatrixAt(i, dummy.matrix);
    });
    meshRef.instanceMatrix.needsUpdate = true;
  }, [positions, count, meshRef]);

  // Wind animation - update in useFrame
  // We'll use a custom hook approach via the parent
  return <primitive object={meshRef} />;
}

// Need to import primitive
import { useFrame, useThree } from "@react-three/fiber";
import { primitive } from "@react-three/fiber";

function CropFieldAnimated({
  positions,
  color,
  windSpeed,
  time,
}: {
  positions: THREE.Vector3[];
  color: string;
  windSpeed: number;
  time: number;
}) {
  const count = positions.length;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices = [
      -0.12, 0, 0,  0.12, 0, 0,  0, 0.4, 0,
      -0.12, 0, 0,  0.12, 0, 0,  0, 0.4, 0,
      -0.12, 0, 0,  0.12, 0, 0,  0, 0.4, 0,
    ];
    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const material = useMemo(() =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.7,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.1,
    }),
    [color]
  );

  const meshRef = useMemo(() => new THREE.InstancedMesh(geometry, material, count), [geometry, material, count]);

  // Set initial matrices
  useMemo(() => {
    positions.forEach((pos, i) => {
      dummy.position.copy(pos);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      const scale = 0.7 + Math.random() * 0.5;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.setMatrixAt(i, dummy.matrix);
    });
    meshRef.instanceMatrix.needsUpdate = true;
  }, [positions, count, meshRef]);

  // Wind animation
  useFrame((_, delta) => {
    const currentTime = performance.now() * 0.001 * windSpeed;
    positions.forEach((pos, i) => {
      meshRef.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);

      // Wind sway based on position and time
      const swayX = Math.sin(currentTime + pos.x * 0.5 + pos.z * 0.3) * 0.08;
      const swayZ = Math.cos(currentTime * 0.7 + pos.x * 0.3 + pos.z * 0.5) * 0.05;

      dummy.rotation.x = swayX;
      dummy.rotation.z = swayZ;
      dummy.updateMatrix();
      meshRef.setMatrixAt(i, dummy.matrix);
    });
    meshRef.instanceMatrix.needsUpdate = true;
  });

  return <primitive object={meshRef} />;
}

export default AgriField;