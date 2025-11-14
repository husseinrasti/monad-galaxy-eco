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

// Helper: Process image texture to grayscale heightmap with Gaussian blur
const createHeightmapFromTexture = (texture: THREE.Texture): THREE.Texture => {
  const image = texture.image;
  if (!image) return texture;

  // Create canvas to process image
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return texture;

  canvas.width = 512;
  canvas.height = 512;

  // Draw original image
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Convert to grayscale (white = land = high, other = low)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    // Calculate grayscale value
    const gray = (r + g + b) / 3;

    // If pixel is mostly transparent, make it dark (water)
    // If pixel has color (logo), make it bright (land)
    const heightValue = a > 128 ? gray : 0;

    data[i] = heightValue;
    data[i + 1] = heightValue;
    data[i + 2] = heightValue;
    data[i + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);

  // Apply Gaussian blur for smooth transitions
  ctx.filter = "blur(8px)";
  const blurredImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.filter = "none";
  ctx.putImageData(blurredImageData, 0, 0);

  // Apply blur one more time for even smoother transitions
  ctx.filter = "blur(4px)";
  ctx.drawImage(canvas, 0, 0);

  // Create new texture from processed canvas
  const heightmapTexture = new THREE.CanvasTexture(canvas);
  heightmapTexture.needsUpdate = true;

  return heightmapTexture;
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
  const meshRef = useRef<THREE.Mesh>(null);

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

  // Process texture into heightmap
  const heightmapTexture = useMemo(() => {
    if (!planetTexture) return null;
    return createHeightmapFromTexture(planetTexture);
  }, [planetTexture]);

  useEffect(() => {
    if (!planetTexture || !heightmapTexture) {
      return;
    }

    planetTexture.colorSpace = THREE.SRGBColorSpace;
    planetTexture.anisotropy = 8;
    planetTexture.needsUpdate = true;
  }, [planetTexture, heightmapTexture]);

  const planetRadius = 1;
  const displacementScale = 0.15; // Elevation amount for land
  const boxSize = 0.15;
  const boxOffset = boxSize * 0.2 + 0.02 + displacementScale;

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

  // Custom shader modification for color rules: white land, project color water
  useEffect(() => {
    if (!meshRef.current || !heightmapTexture) return;

    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    
    material.onBeforeCompile = (shader) => {
      // Add uniform for project color
      shader.uniforms.projectColor = { value: new THREE.Color(color) };

      // Declare the uniform in the fragment shader
      shader.fragmentShader = `
        uniform vec3 projectColor;
        ${shader.fragmentShader}
      `;

      // Modify fragment shader to apply color based on displacement
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
        #ifdef USE_MAP
          vec4 sampledDiffuseColor = texture2D(map, vMapUv);
          
          // Use the grayscale value as height indicator
          float heightValue = (sampledDiffuseColor.r + sampledDiffuseColor.g + sampledDiffuseColor.b) / 3.0;
          
          // Threshold for land vs water (adjust as needed)
          float landThreshold = 0.3;
          
          // Create color based on height
          vec3 landColor = vec3(1.0, 1.0, 1.0); // Pure white for land
          vec3 waterColor = projectColor; // Project color for water
          
          // Smooth transition between water and land
          float mixFactor = smoothstep(landThreshold - 0.1, landThreshold + 0.1, heightValue);
          vec3 finalColor = mix(waterColor, landColor, mixFactor);
          
          // Use full opacity (1.0) for land areas, keep original alpha for water
          float finalAlpha = mix(sampledDiffuseColor.a, 1.0, mixFactor);
          
          diffuseColor *= vec4(finalColor, finalAlpha);
        #endif
        `
      );
    };

    material.needsUpdate = true;
  }, [heightmapTexture, color]);

  return (
    <group ref={planetRef}>
      {/* Main Planet with Displacement */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[planetRadius, 256, 256]} />
        <meshStandardMaterial
          map={heightmapTexture}
          displacementMap={heightmapTexture}
          displacementScale={displacementScale}
          color={color}
          roughness={0.45}
          metalness={0.15}
          emissive={color}
          emissiveIntensity={0.0}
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
