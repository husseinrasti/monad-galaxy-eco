// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { Float, Html } from "@react-three/drei";

interface Task {
  id: string;
  label: string;
  url: string;
  boxType: "blue" | "purple" | "gold";
  xpValue: number;
}

interface ProjectPlanetProps {
  color: string;
  logo?: string | null;
  tasks: Task[];
  completedTasks: string[];
  onTaskClick: (taskId: string, url: string) => void;
  completingTaskId: string | null;
}

const colorMap = {
  blue: "#4F6DFB",
  purple: "#836EF9",
  gold: "#E0B100",
};

export const ProjectPlanet = ({
  color,
  logo,
  tasks,
  completedTasks,
  onTaskClick,
  completingTaskId,
}: ProjectPlanetProps) => {
  const planetRef = useRef<THREE.Group>(null);

  // Auto-rotate the planet
  useFrame((state, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.05;
    }
  });

  const textureUrl = useMemo(() => {
    if (logo && logo.length > 0) {
      return logo;
    }
    return "/images/monad-logo.png";
  }, [logo]);

  const planetTexture = useLoader(THREE.TextureLoader, textureUrl);

  useEffect(() => {
    if (!planetTexture) {
      return;
    }

    planetTexture.colorSpace = THREE.SRGBColorSpace;
    planetTexture.anisotropy = 8;
    planetTexture.needsUpdate = true;
  }, [planetTexture]);

  // Generate random positions for boxes above planet surface
  const positions = useMemo(() => {
    return tasks.map(() => {
      const phi = Math.random() * 2 * Math.PI;
      const theta = Math.random() * Math.PI;
      const r = 1.3; // slightly above surface
      return [
        r * Math.sin(theta) * Math.cos(phi),
        r * Math.cos(theta),
        r * Math.sin(theta) * Math.sin(phi),
      ] as [number, number, number];
    });
  }, [tasks]);

  const planetRadius = 1;

  return (
    <group ref={planetRef}>
      {/* Main Planet */}
      <mesh>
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

      {/* Task Boxes */}
      {tasks.map((task, i) => {
        const isCompleted = completedTasks.includes(task.id);
        const isCompleting = completingTaskId === task.id;

        return (
          <Float
            key={task.id}
            position={positions[i]}
            speed={1.2}
            rotationIntensity={0.3}
            floatIntensity={0.5}
          >
            <TaskBox
              task={task}
              isCompleted={isCompleted}
              isCompleting={isCompleting}
              onClick={() => onTaskClick(task.id, task.url)}
            />
          </Float>
        );
      })}
    </group>
  );
};

interface TaskBoxProps {
  task: Task;
  isCompleted: boolean;
  isCompleting: boolean;
  onClick: () => void;
}

const TaskBox = ({ task, isCompleted, isCompleting, onClick }: TaskBoxProps) => {
  const boxRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [showXp, setShowXp] = useState(false);

  useFrame((state, delta) => {
    if (boxRef.current) {
      boxRef.current.rotation.y += delta * 0.5;
      boxRef.current.rotation.x += delta * 0.2;
    }
  });

  const handleClick = () => {
    if (!isCompleted && !isCompleting) {
      setShowXp(true);
      setTimeout(() => setShowXp(false), 2000);
    }
    onClick();
  };

  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "default";
  };

  const boxColor = isCompleted
    ? colorMap[task.boxType]
    : hovered
    ? "#888"
    : "#555";

  const emissiveColor = isCompleted ? colorMap[task.boxType] : "#111";
  const emissiveIntensity = isCompleted ? 1.5 : hovered ? 0.5 : 0.3;

  return (
    <group
      ref={boxRef}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      scale={hovered ? 1.2 : 1}
    >
      {/* Box Mesh */}
      <mesh castShadow>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshStandardMaterial
          color={boxColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>

      {/* Tooltip on hover */}
      {hovered && !showXp && (
        <Html center distanceFactor={5}>
          <div className="bg-monad-black/90 backdrop-blur-md border border-monad-purple/30 rounded-lg px-3 py-2 shadow-lg whitespace-nowrap pointer-events-none">
            <p className="text-monad-light text-sm font-medium">{task.label}</p>
            <p className="text-monad-light/60 text-xs mt-1">
              {isCompleted ? "✓ Completed" : `Reward: ${task.xpValue} XP`}
            </p>
            <p
              className="text-xs mt-1 font-semibold"
              style={{ color: colorMap[task.boxType] }}
            >
              {task.boxType.toUpperCase()} BOX
            </p>
          </div>
        </Html>
      )}

      {/* XP Animation */}
      {(showXp || isCompleting) && (
        <Html center distanceFactor={5}>
          <div
            className="xp-float font-bold text-lg pointer-events-none"
            style={{
              color: colorMap[task.boxType],
              textShadow: `0 0 10px ${colorMap[task.boxType]}`,
            }}
          >
            +{task.xpValue} XP
          </div>
        </Html>
      )}

      {/* Glow effect for completed boxes */}
      {isCompleted && (
        <mesh scale={1.8}>
          <boxGeometry args={[0.15, 0.15, 0.15]} />
          <meshBasicMaterial
            color={colorMap[task.boxType]}
            transparent
            opacity={0.2}
            side={THREE.BackSide}
          />
        </mesh>
      )}
    </group>
  );
};
