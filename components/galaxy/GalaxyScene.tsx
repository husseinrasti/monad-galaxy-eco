// @ts-nocheck
"use client";

import { memo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { KernelSize } from "postprocessing";
import { Suspense } from "react";
import { MonadCore } from "./MonadCore";
import { SpiralGalaxy } from "./SpiralGalaxy";
import { PlanetNodes } from "./PlanetNodes";
import type { Doc } from "@/convex/_generated/dataModel";

interface GalaxySceneProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string) => void;
}

const GalaxyScene = memo(function GalaxyScene({ projects, onPlanetClick }: GalaxySceneProps) {
  return (
    <div className="w-full h-screen">
      <Canvas
        camera={{
          position: [0, 5, 15],
          fov: 60,
        }}
        gl={{ antialias: true, alpha: true }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          {/* Ambient lighting */}
          {/* @ts-expect-error - React Three Fiber types */}
          <ambientLight intensity={0.3} />
          {/* @ts-expect-error - React Three Fiber types */}
          <pointLight position={[0, 0, 0]} intensity={2} color="#836EF9" />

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

          {/* Camera controls */}
          <OrbitControls
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={50}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
          />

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

