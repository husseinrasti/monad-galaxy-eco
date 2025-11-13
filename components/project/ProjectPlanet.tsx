// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html, useTexture } from "@react-three/drei";

interface Task {
  id: string;
  label: string;
  url: string;
}

interface ProjectPlanetProps {
  color: string;
  logo?: string | null;
  tasks: Task[];
  completedTasks: string[];
  onTaskClick: (taskId: string, url: string) => void;
  completingTaskId: string | null;
}

// Convert index to spherical coordinates for even distribution
const getSphericalPosition = (index: number, total: number, radius: number) => {
  // Golden angle for better distribution
  const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle in radians
  const y = 1 - (index / (total - 1)) * 2; // y goes from 1 to -1
  const radiusAtY = Math.sqrt(1 - y * y); // radius at y
  const theta = phi * index;

  const x = Math.cos(theta) * radiusAtY * radius;
  const z = Math.sin(theta) * radiusAtY * radius;
  const yPos = y * radius;

  return [x, yPos, z];
};

export const ProjectPlanet = ({
  color,
  logo,
  tasks,
  completedTasks,
  onTaskClick,
  completingTaskId,
}: ProjectPlanetProps) => {
  const planetRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  // Auto-rotate the planet
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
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

  const planetRadius = 1;

  return (
    <group ref={groupRef}>
      {/* Main Planet */}
      <mesh ref={planetRef}>
        <sphereGeometry args={[planetRadius, 64, 64]} />
        <meshStandardMaterial
          map={planetTexture}
          color={color}
          roughness={0.45}
          metalness={0.15}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Task Markers */}
      {tasks.map((task, index) => {
        const position = getSphericalPosition(index, tasks.length, planetRadius * 1.05);
        const isCompleted = completedTasks.includes(task.id);
        const isCompleting = completingTaskId === task.id;

        return (
          <TaskMarker
            key={task.id}
            position={position}
            task={task}
            isCompleted={isCompleted}
            isCompleting={isCompleting}
            onClick={() => onTaskClick(task.id, task.url)}
            color={color}
          />
        );
      })}
    </group>
  );
};

interface TaskMarkerProps {
  position: number[];
  task: Task;
  isCompleted: boolean;
  isCompleting: boolean;
  onClick: () => void;
  color: string;
}

const TaskMarker = ({
  position,
  task,
  isCompleted,
  isCompleting,
  onClick,
  color,
}: TaskMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const markerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (markerRef.current && (hovered || isCompleting)) {
      markerRef.current.scale.setScalar(
        1 + Math.sin(state.clock.elapsedTime * 4) * 0.2
      );
    } else if (markerRef.current) {
      markerRef.current.scale.setScalar(1);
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

  const markerColor = isCompleted
    ? "#10b981" // green for completed
    : isCompleting
    ? "#f59e0b" // orange for completing
    : color;

  return (
    <group position={position}>
      <mesh
        ref={markerRef}
        onClick={onClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial
          color={markerColor}
          emissive={markerColor}
          emissiveIntensity={isCompleted ? 0.5 : 1.0}
          transparent
          opacity={isCompleted ? 0.7 : 1.0}
        />
      </mesh>

      {/* Glow effect */}
      {(hovered || isCompleting) && (
        <mesh scale={2}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial
            color={markerColor}
            transparent
            opacity={0.2}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {/* Tooltip on hover */}
      {hovered && (
        <Html distanceFactor={5}>
          <div className="bg-monad-black/90 backdrop-blur-md border border-monad-purple/30 rounded-lg px-3 py-2 shadow-lg whitespace-nowrap pointer-events-none">
            <p className="text-monad-light text-sm font-medium">
              {task.label}
            </p>
            {isCompleted && (
              <p className="text-green-400 text-xs mt-1">✓ Completed</p>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

