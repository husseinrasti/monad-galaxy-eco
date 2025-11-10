// @ts-nocheck
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrbitRingProps {
  radius: number;
  rotationSpeed: number;
  children: React.ReactNode;
}

export const OrbitRing = ({ radius, rotationSpeed, children }: OrbitRingProps) => {
  const ringRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.y += rotationSpeed;
    }
  });

  return (
    // @ts-expect-error - React Three Fiber types
    <group ref={ringRef}>
      {children}
    </group>
  );
};

