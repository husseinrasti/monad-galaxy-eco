// @ts-nocheck
"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTexture, Billboard } from "@react-three/drei";

export const MonadCore = () => {
  const diskRef = useRef<THREE.Mesh>(null);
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
    if (diskRef.current) {
      diskRef.current.rotation.z += 0.0003;
    }
  });

  const diskRadius = 3.2;

  return (
    // @ts-expect-error - React Three Fiber types
    <group position={[0, 0, 0]}>
      {/* Void core (black hole center) */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh scale={0.6}>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[1.0, 128, 128]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          color="black"
          roughness={1}
          metalness={0}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Monad logo billboard */}
      <Billboard follow={true} position={[0, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <mesh scale={0.9}>
          {/* @ts-expect-error - React Three Fiber types */}
          <planeGeometry args={[1.5, 1.5]} />
          {/* @ts-expect-error - React Three Fiber types */}
          <meshBasicMaterial map={monadTexture} transparent />
        </mesh>
      </Billboard>

      {/* Accretion disk */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <ringGeometry args={[diskRadius - 0.6, diskRadius, 256]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshBasicMaterial
          color="#8f6bf9"
          transparent
          opacity={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Point light at center */}
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#836EF9" intensity={3} distance={30} decay={2} />
    </group>
  );
};

