// @ts-nocheck
"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export const MonadCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const monadTexture = useTexture("/images/monad-logo.png");

  useEffect(() => {
    if (!monadTexture) {
      return;
    }

    monadTexture.colorSpace = THREE.SRGBColorSpace;
    monadTexture.anisotropy = 16;
    monadTexture.needsUpdate = true;
  }, [monadTexture]);

  useFrame((state) => {
    if (meshRef.current && glowRef.current) {
      // Very slight idle Y rotation
      meshRef.current.rotation.y += 0.0005;

      // Very subtle pulse scaling
      const pulseScale = 1 + Math.sin(state.clock.elapsedTime * 0.3) * 0.02;
      meshRef.current.scale.set(pulseScale, pulseScale, pulseScale);

      // Pulsating glow
      const glowScale = 1 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
      glowRef.current.scale.set(glowScale, glowScale, glowScale);
      glowRef.current.rotation.y -= 0.0003;
    }
  });

  return (
    // @ts-expect-error - React Three Fiber types
    <group position={[0, 0, 0]}>
      {/* Core sphere */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={meshRef} scale={1.6}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[1.2, 128, 128]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          map={monadTexture}
          emissive="#836EF9"
          emissiveIntensity={0.9}
          metalness={0.4}
          roughness={0.25}
        />
      </mesh>

      {/* Outer glow */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={glowRef}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[2.5, 64, 64]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshBasicMaterial
          color="#836EF9"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Point light at center */}
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#836EF9" intensity={5} distance={35} decay={2} />
    </group>
  );
};

