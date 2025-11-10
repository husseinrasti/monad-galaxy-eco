// @ts-nocheck
"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Planet } from "./Planet";
import { Doc } from "@/convex/_generated/dataModel";
import { generateProjectColor } from "@/lib/utils";

interface PlanetNodesProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string) => void;
}

const RING_CONFIGS = [
  { count: 5, radius: 4.5, speed: 0.00025 },
  { count: 8, radius: 6.0, speed: 0.0002 },
  { count: 12, radius: 7.5, speed: 0.00018 },
  { count: 15, radius: 9.5, speed: 0.00015 },
  { count: 18, radius: 11.5, speed: 0.00013 },
  { count: 16, radius: 13.5, speed: 0.00011 },
  { count: 14, radius: 16.0, speed: 0.0001 },
  { count: Infinity, radius: 18.5, speed: 0.00008 },
];

const OrbitRing = ({ children, rotationSpeed }: { children: React.ReactNode; rotationSpeed: number }) => {
  const ringRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.y += rotationSpeed;
    }
  });

  return <group ref={ringRef}>{children}</group>;
};

export const PlanetNodes = ({ projects, onPlanetClick }: PlanetNodesProps) => {
  const rings = useMemo(() => {
    const result: Array<{
      config: typeof RING_CONFIGS[0];
      planets: Array<{
        project: Doc<"projects">;
        angle: number;
        color: string;
        logo: string | undefined;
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
        <OrbitRing key={ringIndex} rotationSpeed={ring.config.speed}>
          {ring.planets.map(({ project, angle, color, logo }) => {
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
                onClick={() => onPlanetClick(project._id)}
              />
            );
          })}
        </OrbitRing>
      ))}
    </group>
  );
};

