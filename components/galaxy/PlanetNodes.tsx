// @ts-nocheck
"use client";

import { useRef, memo } from "react";
import { useFrame } from "@react-three/fiber";
import { Planet } from "./Planet";
import { Doc } from "@/convex/_generated/dataModel";
import { OrbitRingData } from "@/lib/galaxyUtils";

interface PlanetNodesProps {
  projects: Array<Doc<"projects">>; // Kept for memo comparison optimization if needed
  rings: OrbitRingData[];
  onPlanetClick: (projectId: string, screenPosition: { x: number; y: number }, project: Doc<"projects">, color: string) => void;
}

const OrbitRing = memo(({ children, rotationSpeed }: { children: React.ReactNode; rotationSpeed: number }) => {
  const ringRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.y += rotationSpeed;
    }
  });

  return <group ref={ringRef}>{children}</group>;
});

OrbitRing.displayName = "OrbitRing";

export const PlanetNodes = memo(({ projects, rings, onPlanetClick }: PlanetNodesProps) => {
  // Rings are now passed in from parent, calculated by calculateOrbits

  return (
    <group>
      {rings.map((ring, ringIndex) => (
        <OrbitRing key={`ring-${ringIndex}`} rotationSpeed={ring.speed}>
          {ring.planets.map(({ project, angle, color, logo, planetSize }) => {
            const position: [number, number, number] = [
              Math.cos(angle) * ring.radius,
              0,
              Math.sin(angle) * ring.radius,
            ];

            return (
              <Planet
                key={project._id}
                position={position}
                color={color}
                logo={logo}
                name={project.name}
                category={project.category}
                onClick={(screenPosition) => onPlanetClick(project._id, screenPosition, project, color)}
                planetSize={planetSize}
              />
            );
          })}
        </OrbitRing>
      ))}
    </group>
  );
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if project IDs change or length changes
  // Since rings are derived from projects, checking projects is sufficient
  if (prevProps.projects.length !== nextProps.projects.length) {
    return false;
  }
  
  const prevIds = prevProps.projects.map(p => p._id).join(',');
  const nextIds = nextProps.projects.map(p => p._id).join(',');
  
  return prevIds === nextIds;
});

PlanetNodes.displayName = "PlanetNodes";
