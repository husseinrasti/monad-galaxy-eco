// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html, useTexture } from "@react-three/drei";

interface PlanetProps {
  position: [number, number, number];
  color: string;
  logo?: string | null;
  name: string;
  category: string[];
  onClick: () => void;
  planetSize?: 1 | 2 | 3;
}

export const Planet = ({
  position,
  color,
  logo,
  name,
  category,
  onClick,
  planetSize = 1,
}: PlanetProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.01;
    }
  });

  const textureUrl = useMemo(() => {
    if (logo && logo.length > 0) {
      return logo;
    }
    return "/images/monad-logo.png";
  }, [logo]);

  const planetTexture = useTexture(textureUrl);

  useEffect(() => {
    if (!planetTexture) {
      return;
    }

    planetTexture.colorSpace = THREE.SRGBColorSpace;
    planetTexture.anisotropy = 8;
    planetTexture.needsUpdate = true;
  }, [planetTexture]);

  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "default";
  };

  // Calculate base scale based on planetSize
  const sizeScale = useMemo(() => {
    switch (planetSize) {
      case 1:
        return 1.0; // Small (default)
      case 2:
        return 1.25; // Medium
      case 3:
        return 1.4; // Large
      default:
        return 1.0;
    }
  }, [planetSize]);

  const scale = hovered ? sizeScale * 1.3 : sizeScale;

  return (
    // @ts-expect-error - React Three Fiber types
    <group ref={groupRef} position={position} scale={scale}>
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh
        onClick={onClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[0.4, 48, 48]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          map={planetTexture}
          color={color}
          transparent
          opacity={0.95}
          roughness={0.45}
          metalness={0.15}
          emissive={color}
          emissiveIntensity={hovered ? 0.6 : 0.2}
        />
      </mesh>

      {/* Tooltip on hover */}
      {hovered && (
        <Html distanceFactor={10}>
          <div className="bg-monad-black/90 backdrop-blur-md border border-monad-purple/30 rounded-lg px-4 py-2 shadow-lg min-w-[200px]">
            <h3 className="font-heading font-semibold text-monad-light text-base mb-1">
              {name}
            </h3>
            <p className="text-monad-light/60 text-xs">
              {category.join(", ")}
            </p>
          </div>
        </Html>
      )}

      {/* Orbital glow */}
      {hovered && (
        // @ts-expect-error - React Three Fiber types
        <mesh scale={1.5}>
          {/* @ts-expect-error - React Three Fiber types */}
          <sphereGeometry args={[0.4, 48, 48]} />
          {/* @ts-expect-error - React Three Fiber types */}
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.1}
            side={THREE.BackSide}
          />
        </mesh>
      )}
    </group>
  );
};

