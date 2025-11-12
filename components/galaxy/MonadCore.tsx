// @ts-nocheck
"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

export const MonadCore = () => {
  const meshRef = useRef();
  const monadTexture = useTexture("/images/monad-logo.png");

  monadTexture.colorSpace = THREE.SRGBColorSpace;
  monadTexture.anisotropy = 16;
  monadTexture.wrapS = THREE.RepeatWrapping;
  monadTexture.wrapT = THREE.RepeatWrapping;
  monadTexture.repeat.set(2, 1);
  monadTexture.needsUpdate = true;

  const planetRadius = 0.4;
  const coreRadius = planetRadius * 6;

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2; 
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Blackhole with Monad logo texture */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[coreRadius, 128, 128]} />
        <meshStandardMaterial
          color="#000000"
          map={monadTexture}
          emissiveMap={monadTexture}
          emissive="#ffffff"
          emissiveIntensity={0.6}
          metalness={0.4}
          roughness={0.8}
          transparent={false}
        />
      </mesh>
    </group>
  );
};
