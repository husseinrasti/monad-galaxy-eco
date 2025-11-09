"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";

interface PlanetProps {
  position: [number, number, number];
  color: string;
  name: string;
  category: string[];
  onClick: () => void;
}

export const Planet = ({
  position,
  color,
  name,
  category,
  onClick,
}: PlanetProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "default";
  };

  const scale = hovered ? 1.3 : 1;

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        scale={scale}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : 0.3}
          roughness={0.5}
          metalness={0.5}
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
        <mesh scale={1.5}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.2}
            side={THREE.BackSide}
          />
        </mesh>
      )}
    </group>
  );
};

