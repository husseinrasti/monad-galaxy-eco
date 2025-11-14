// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { Html, Billboard } from "@react-three/drei";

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
  isSignedIn: boolean;
}

const colorMap = {
  blue: "#85E6FF",
  purple: "#6E54FF",
  gold: "#E0B100",
};

export const ProjectPlanet = ({
  color,
  logo,
  tasks,
  completedTasks,
  onTaskClick,
  completingTaskId,
  isSignedIn,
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

  const planetRadius = 1;
  const boxSize = 0.15;
  // Offset boxes by half their size plus clearance to prevent intersection
  const boxOffset = boxSize * 0.5 + 0.05;

  // Generate positions on planet surface
  const positions = useMemo(() => {
    return tasks.map(() => {
      const v = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1
      ).normalize();
      return v.multiplyScalar(planetRadius + boxOffset);
    });
  }, [tasks, planetRadius, boxOffset]);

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
          <TaskBox
            key={task.id}
            position={positions[i]}
            task={task}
            isCompleted={isCompleted}
            isCompleting={isCompleting}
            onClick={() => onTaskClick(task.id, task.url)}
            projectColor={color}
            isSignedIn={isSignedIn}
            boxSize={boxSize}
          />
        );
      })}
    </group>
  );
};

interface TaskBoxProps {
  position: THREE.Vector3;
  task: Task;
  isCompleted: boolean;
  isCompleting: boolean;
  onClick: () => void;
  projectColor: string;
  isSignedIn: boolean;
  boxSize: number;
}

const TaskBox = ({
  position,
  task,
  isCompleted,
  isCompleting,
  onClick,
  projectColor,
  isSignedIn,
  boxSize,
}: TaskBoxProps) => {
  const boxRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [hasOpenedUrl, setHasOpenedUrl] = useState(false);
  const [showXp, setShowXp] = useState(false);

  // Load box texture
  const boxTexture = useLoader(THREE.TextureLoader, "/images/box.png");

  const handleClick = () => {
    // If not signed in: just open link
    if (!isSignedIn) {
      window.open(task.url, "_blank");
      return;
    }

    // If already completed: just open link
    if (isCompleted) {
      window.open(task.url, "_blank");
      return;
    }

    // First click: open URL
    if (!hasOpenedUrl) {
      setHasOpenedUrl(true);
      window.open(task.url, "_blank");
      return;
    }

    // Second click: reveal XP and complete task
    if (hasOpenedUrl) {
      setShowXp(true);
      setTimeout(() => setShowXp(false), 2000);
      onClick(); // Triggers the backend mutation
    }
  };

  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "default";
  };

  // Compute tint color overlay
  const computeTint = () => {
    if (isCompleted || hasOpenedUrl) {
      // After first click or completed: reveal full box type color
      return new THREE.Color(colorMap[task.boxType]);
    }
    // Unopened: dim/locked tint using project color
    return new THREE.Color(projectColor).multiplyScalar(0.3);
  };

  const computedTint = computeTint();

  return (
    <group position={position.toArray() as [number, number, number]}>
      <Billboard
        follow={true}
        lockX={false}
        lockY={false}
        lockZ={false}
      >
        <group
          ref={boxRef}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          scale={hovered ? 1.15 : 1}
        >
          {/* Box Sprite with Texture */}
          <mesh>
            <planeGeometry args={[boxSize, boxSize]} />
            <meshBasicMaterial
              map={boxTexture}
              transparent
              color={computedTint}
              alphaTest={0.1}
            />
          </mesh>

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

        </group>
      </Billboard>
    </group>
  );
};
