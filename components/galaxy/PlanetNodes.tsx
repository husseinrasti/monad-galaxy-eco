// @ts-nocheck
"use client";

import { useMemo, useRef, memo } from "react";
import { useFrame } from "@react-three/fiber";
import { Planet } from "./Planet";
import { Doc } from "@/convex/_generated/dataModel";
import { generateProjectColor } from "@/lib/utils";

interface PlanetNodesProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string, screenPosition: { x: number; y: number }, project: Doc<"projects">, color: string) => void;
}

const RING_CONFIGS = [
  { count: 5, radius: 4.5, speed: 0.0005 },
  { count: 8, radius: 6.0, speed: 0.0004 },
  { count: 12, radius: 7.5, speed: 0.00036 },
  { count: 15, radius: 9.5, speed: 0.0003 },
  { count: 18, radius: 11.5, speed: 0.00026 },
  { count: 21, radius: 13.5, speed: 0.00022 },
  { count: 16, radius: 16.0, speed: 0.0002 },
  { count: Infinity, radius: 18.5, speed: 0.00016 },
];

const OrbitRing = memo(({ children, rotationSpeed, ringIndex }: { children: React.ReactNode; rotationSpeed: number; ringIndex: number }) => {
  const ringRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.y += rotationSpeed;
    }
  });

  return <group ref={ringRef}>{children}</group>;
});

OrbitRing.displayName = "OrbitRing";

export const PlanetNodes = memo(({ projects, onPlanetClick }: PlanetNodesProps) => {
  const rings = useMemo(() => {
    const result: Array<{
      config: typeof RING_CONFIGS[0];
      planets: Array<{
        project: Doc<"projects">;
        angle: number;
        color: string;
        logo: string | undefined;
        planetSize: 1 | 2 | 3;
      }>;
    }> = [];

    let projectIndex = 0;

    for (const config of RING_CONFIGS) {
      const planetsInRing: typeof result[0]["planets"] = [];
      const ringSize = config.count === Infinity ? projects.length - projectIndex : config.count;

      for (let i = 0; i < ringSize && projectIndex < projects.length; i++, projectIndex++) {
        const project = projects[projectIndex];
        const angle = (i / ringSize) * Math.PI * 2;
        const color = project.color || generateProjectColor(project.name);

        planetsInRing.push({
          project,
          angle,
          color,
          logo: project.logo,
          planetSize: project.planetSize || 2,
        });
      }

      if (planetsInRing.length > 0) {
        result.push({ config, planets: planetsInRing });
      }

      if (projectIndex >= projects.length) break;
    }

    return result;
  }, [projects]);

  return (
    <group>
      {rings.map((ring, ringIndex) => (
        <OrbitRing key={`ring-${ringIndex}`} rotationSpeed={ring.config.speed} ringIndex={ringIndex}>
          {ring.planets.map(({ project, angle, color, logo, planetSize }) => {
            const position: [number, number, number] = [
              Math.cos(angle) * ring.config.radius,
              0,
              Math.sin(angle) * ring.config.radius,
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
  // Custom comparison: only re-render if project IDs change
  if (prevProps.projects.length !== nextProps.projects.length) {
    return false;
  }
  
  const prevIds = prevProps.projects.map(p => p._id).join(',');
  const nextIds = nextProps.projects.map(p => p._id).join(',');
  
  return prevIds === nextIds;
});

PlanetNodes.displayName = "PlanetNodes";

