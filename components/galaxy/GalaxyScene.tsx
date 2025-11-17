// @ts-nocheck
"use client";

import { memo, useEffect, useState } from "react";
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

  // Adjust camera position for mobile - further back to see more of the galaxy
  const cameraPosition: [number, number, number] = isMobile ? [0, 8, 22] : [0, 5, 15];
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

          {/* Stars background */}
          <Stars
            radius={100}
            depth={50}
            count={5000}
            factor={4}
            saturation={0}
            fade
            speed={1}
          />

          {/* Spiral Galaxy Nebula */}
          <SpiralGalaxy />

          {/* Central Monad Core */}
          <MonadCore />

          {/* Project planets */}
          <PlanetNodes projects={projects} onPlanetClick={onPlanetClick} />

          {/* Enhanced Camera controls with smooth damping, auto-center, and parallax */}
          <EnhancedCameraControls />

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

