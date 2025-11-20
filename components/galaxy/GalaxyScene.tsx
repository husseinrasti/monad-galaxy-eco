// @ts-nocheck
"use client";

import { memo, useEffect, useState, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { KernelSize } from "postprocessing";
import { Suspense } from "react";
import { MonadCore } from "./MonadCore";
import { SpiralGalaxy } from "./SpiralGalaxy";
import { PlanetNodes } from "./PlanetNodes";
import { EnhancedCameraControls } from "./EnhancedCameraControls";
import type { Doc } from "@/convex/_generated/dataModel";
import { calculateOrbits } from "@/lib/galaxyUtils";

interface GalaxySceneProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string, screenPosition: { x: number; y: number }, project: Doc<"projects">, color: string) => void;
}

const GalaxyScene = memo(function GalaxyScene({ projects, onPlanetClick }: GalaxySceneProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate dynamic orbits and max radius
  const { rings, maxRadius } = useMemo(() => calculateOrbits(projects), [projects]);

  // Adjust initial camera position based on maxRadius and device type
  const desktopZ = Math.max(15, maxRadius * 1.5);
  const mobileZ = Math.max(22, maxRadius * 2.0);
  
  const cameraPosition: [number, number, number] = isMobile 
    ? [0, 8, mobileZ] 
    : [0, 5, desktopZ];
    
  const cameraFov = isMobile ? 70 : 60;

  return (
    <div className="w-full h-screen">
      <Canvas
        camera={{
          position: cameraPosition,
          fov: cameraFov,
        }}
        gl={{ antialias: true, alpha: true }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          {/* Ambient lighting */}
          {/* @ts-expect-error - React Three Fiber types */}
          <ambientLight intensity={0.3} />
          {/* @ts-expect-error - React Three Fiber types */}
          <pointLight position={[0, 0, 0]} intensity={2} color="#6E54FF" />

          {/* Stars background - scale with maxRadius so it always feels big */}
          <Stars
            radius={Math.max(100, maxRadius * 3)}
            depth={50}
            count={5000}
            factor={4}
            saturation={0}
            fade
            speed={1}
          />

          {/* Spiral Galaxy Nebula - scaled slightly with galaxy size */}
          <group scale={Math.max(1, maxRadius / 15)}>
            <SpiralGalaxy />
          </group>

          {/* Central Monad Core */}
          <MonadCore />

          {/* Project planets with dynamic rings */}
          <PlanetNodes projects={projects} rings={rings} onPlanetClick={onPlanetClick} />

          {/* Enhanced Camera controls with dynamic limits */}
          <EnhancedCameraControls maxRadius={maxRadius} />

          {/* Post-processing effects */}
          <EffectComposer>
            <Bloom
              intensity={0.25}
              luminanceThreshold={0.3}
              luminanceSmoothing={0.4}
              kernelSize={KernelSize.SMALL}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
});

export default GalaxyScene;
