// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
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

  const [planetTexture, setPlanetTexture] = useState<THREE.Texture | null>(null);
  const [isLoadingTexture, setIsLoadingTexture] = useState(true);

  // Load texture with error handling
  useEffect(() => {
    const textureUrl = logo && logo.length > 0 ? logo : "/images/monad-logo.png";
    const fallbackUrl = "/images/monad-logo.png";
    
    setIsLoadingTexture(true);
    const loader = new THREE.TextureLoader();
    
    // Try to load the primary texture
    loader.load(
      textureUrl,
      // Success
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        setPlanetTexture(texture);
        setIsLoadingTexture(false);
      },
      // Progress (optional)
      undefined,
      // Error - fallback to default logo
      (error) => {
        console.warn(`Failed to load texture from ${textureUrl}, using fallback`, error);
        
        // Try loading fallback
        loader.load(
          fallbackUrl,
          (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = 8;
            setPlanetTexture(texture);
            setIsLoadingTexture(false);
          },
          undefined,
          (fallbackError) => {
            console.error("Failed to load fallback texture", fallbackError);
            setIsLoadingTexture(false);
          }
        );
      }
    );
  }, [logo]);

  // Process texture into heightmap
  const heightmapTexture = useMemo(() => {
    if (!planetTexture) return null;
    return createHeightmapFromTexture(planetTexture);
  }, [planetTexture]);

  const planetRadius = 1;
  const displacementScale = 0.15; // Elevation amount for land
  const boxSize = 0.15;
  const boxOffset = boxSize * 0.2 + 0.02 + displacementScale;

  // Generate stable positions keyed by task ID - prevents regeneration
  const positionMap = useMemo(() => {
    const map: Record<string, THREE.Vector3> = {};
    tasks.forEach((task) => {
      // Use task ID as deterministic seed for consistent positions
      const seed = task.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      
      // Generate pseudo-random but deterministic values from seed
      const random1 = Math.abs(Math.sin(seed * 12.9898) * 43758.5453123);
      const random2 = Math.abs(Math.sin(seed * 78.233) * 43758.5453123);
      const random3 = Math.abs(Math.sin(seed * 45.164) * 43758.5453123);
      
      const v = new THREE.Vector3(
        (random1 % 1) * 2 - 1,
        (random2 % 1) * 2 - 1,
        (random3 % 1) * 2 - 1
      ).normalize();
      
      map[task.id] = v.multiplyScalar(planetRadius + boxOffset);
    });
    return map;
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
        const position = positionMap[task.id];

        // Skip if position not found (shouldn't happen)
        if (!position) return null;

        return (
          <TaskBox
            key={task.id}
            position={position}
            task={task}
            isCompleted={isCompleted}
            isCompleting={isCompleting}
            onClick={() => onTaskClick(task.id, task.url)}
            projectColor={color}
            isSignedIn={isSignedIn}
            boxSize={boxSize}
            index={i}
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
  index: number;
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
  index,
}: TaskBoxProps) => {
  const boxRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<Array<{ id: number; startTime: number }>>([]);
  const [hovered, setHovered] = useState(false);
  const [hasOpenedUrl, setHasOpenedUrl] = useState(false);
  const [showXp, setShowXp] = useState(false);
  const [dropProgress, setDropProgress] = useState(0);
  const [hasLanded, setHasLanded] = useState(false);
  const [boxTexture, setBoxTexture] = useState<THREE.Texture | null>(null);

  // Load box texture with error handling
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      "/images/box.png",
      (texture) => {
        setBoxTexture(texture);
      },
      undefined,
      (error) => {
        console.error("Failed to load box texture", error);
      }
    );
  }, []);

  // Calculate proper normal vector and offset position to prevent clipping
  const normalVector = useMemo(() => position.clone().normalize(), [position]);
  const surfacePosition = useMemo(() => {
    // Ensure box sits exactly on surface with proper offset
    return normalVector.clone().multiplyScalar(position.length());
  }, [normalVector, position]);

  // Drop-in animation on mount
  useEffect(() => {
    const startTime = Date.now();
    const dropDuration = 800; // 800ms drop animation
    const dropHeight = 0.5; // Start 0.5 units above surface

    const animateDrop = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / dropDuration, 1);

      if (progress < 1) {
        setDropProgress(progress);
        requestAnimationFrame(animateDrop);
      } else {
        setDropProgress(1);
        setHasLanded(true);
      }
    };

    // Stagger the animation based on task index
    const delay = index * 100 + Math.random() * 100;
    const timeout = setTimeout(animateDrop, delay);

    return () => clearTimeout(timeout);
  }, [index]);

  // Easing function for bounce effect
  const easeOutBounce = (t: number): number => {
    const n1 = 7.5625;
    const d1 = 2.75;

    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  };

  // Calculate current position with drop animation
  const currentPosition = useMemo(() => {
    if (dropProgress >= 1) return surfacePosition;

    const dropHeight = 0.5;
    const bounceProgress = easeOutBounce(dropProgress);
    const offset = dropHeight * (1 - bounceProgress);

    return surfacePosition.clone().add(normalVector.clone().multiplyScalar(offset));
  }, [dropProgress, surfacePosition, normalVector]);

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
      // Create particle burst
      const particleCount = 8;
      for (let i = 0; i < particleCount; i++) {
        particlesRef.current.push({
          id: Date.now() + i,
          startTime: Date.now(),
        });
      }
      setTimeout(() => {
        setShowXp(false);
        particlesRef.current = [];
      }, 2000);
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
    <group position={currentPosition.toArray() as [number, number, number]}>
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
          {/* Box Sprite with Texture - only tinted, no aura */}
          <mesh>
            <planeGeometry args={[boxSize, boxSize]} />
            <meshBasicMaterial
              map={boxTexture}
              transparent
              color={computedTint}
              alphaTest={0.1}
            />
          </mesh>

          {/* XP Particles floating toward top-right */}
          {(showXp || isCompleting) && (
            <>
              <XPParticles
                particles={particlesRef.current}
                color={colorMap[task.boxType]}
                xpValue={task.xpValue}
              />
            </>
          )}
        </group>
      </Billboard>
    </group>
  );
};

// XP Particle System Component
interface XPParticlesProps {
  particles: Array<{ id: number; startTime: number }>;
  color: string;
  xpValue: number;
}

const XPParticles = ({ particles, color, xpValue }: XPParticlesProps) => {
  const [, setFrame] = useState(0);

  useFrame(() => {
    setFrame((f) => f + 1); // Force re-render for smooth animation
  });

  const now = Date.now();

  return (
    <>
      {particles.map((particle, index) => {
        const elapsed = now - particle.startTime;
        const duration = 1500; // 1.5 seconds
        const progress = Math.min(elapsed / duration, 1);

        if (progress >= 1) return null;

        // Calculate particle position - move toward top-right
        const xOffset = progress * 1.5; // Move right
        const yOffset = progress * 2.0; // Move up (more than right)
        const zOffset = progress * 0.3; // Slight forward movement

        // Spread particles in a slight cone
        const spread = 0.2;
        const angle = (index / particles.length) * Math.PI * 2;
        const spreadX = Math.cos(angle) * spread * (1 - progress);
        const spreadY = Math.sin(angle) * spread * (1 - progress);

        // Fade out as they move
        const opacity = 1 - progress;
        const scale = 0.05 * (1 + progress * 0.5);

        return (
          <group
            key={particle.id}
            position={[xOffset + spreadX, yOffset + spreadY, zOffset]}
          >
            {/* Glowing particle sphere */}
            <mesh>
              <sphereGeometry args={[scale, 8, 8]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={opacity}
                depthWrite={false}
              />
            </mesh>
            {/* Particle glow */}
            <mesh>
              <sphereGeometry args={[scale * 1.5, 8, 8]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={opacity * 0.3}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Main XP text that stays briefly then fades */}
      <Html center distanceFactor={5}>
        <div
          className="font-bold text-lg pointer-events-none transition-opacity duration-500"
          style={{
            color: color,
            textShadow: `0 0 10px ${color}`,
            opacity: particles.length > 0 ? 1 : 0,
          }}
        >
          +{xpValue} XP
        </div>
      </Html>
    </>
  );
};
