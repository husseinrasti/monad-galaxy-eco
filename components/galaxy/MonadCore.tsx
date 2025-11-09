"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const MonadCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current && glowRef.current) {
      // Slow rotation
      meshRef.current.rotation.y += 0.002;
      glowRef.current.rotation.y -= 0.001;

      // Pulsating glow
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      glowRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Core sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial
          color="#836EF9"
          emissive="#836EF9"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* Outer glow */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshBasicMaterial
          color="#836EF9"
          transparent
          opacity={0.2}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Point light at center */}
      <pointLight color="#836EF9" intensity={3} distance={20} decay={2} />
    </group>
  );
};

