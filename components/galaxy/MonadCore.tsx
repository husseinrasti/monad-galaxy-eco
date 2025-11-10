// @ts-nocheck
"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export const MonadCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);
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
    if (meshRef.current && glowRef.current && innerGlowRef.current) {
      // Slow rotation with subtle oscillation
      meshRef.current.rotation.y += 0.002;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
      
      glowRef.current.rotation.y -= 0.001;
      glowRef.current.rotation.z = Math.cos(state.clock.elapsedTime * 0.15) * 0.05;

      // Pulsating glow
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      glowRef.current.scale.set(scale, scale, scale);
      
      // Inner glow pulse
      const innerScale = 1 + Math.sin(state.clock.elapsedTime * 0.7) * 0.05;
      innerGlowRef.current.scale.set(innerScale, innerScale, innerScale);
      
      // Animate emissive intensity
      if (meshRef.current.material) {
        const material = meshRef.current.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = 1.8 + Math.sin(state.clock.elapsedTime * 0.8) * 0.3;
      }
    }
  });

  return (
    // @ts-expect-error - React Three Fiber types
    <group position={[0, 0, 0]}>
      {/* Core sphere with cosmic texture */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={meshRef}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[0.8, 128, 128]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          map={monadTexture}
          color="#B8A0FF"
          emissive="#836EF9"
          emissiveIntensity={1.8}
          roughness={0.2}
          metalness={0.9}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Inner glow layer */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={innerGlowRef}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[0.95, 64, 64]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshBasicMaterial
          color="#A78BFA"
          transparent
          opacity={0.3}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer glow */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={glowRef}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[1.3, 64, 64]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshBasicMaterial
          color="#836EF9"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Point light at center */}
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#A78BFA" intensity={4} distance={25} decay={2} />
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#836EF9" intensity={2} distance={15} decay={1.5} />
    </group>
  );
};

