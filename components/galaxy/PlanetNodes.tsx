// @ts-nocheck
"use client";

import { useMemo } from "react";
import { Planet } from "./Planet";
import { Doc } from "@/convex/_generated/dataModel";
import { generateProjectColor, getOrbitalRadius } from "@/lib/utils";

interface PlanetNodesProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string) => void;
}

export const PlanetNodes = ({ projects, onPlanetClick }: PlanetNodesProps) => {
  // Generate planet positions based on categories
  const planetData = useMemo(() => {
    return projects.map((project, index) => {
      const radius = getOrbitalRadius(project.category);
      const angle = (index / projects.length) * Math.PI * 2;

      // Add some vertical variance
      const yVariance = (Math.random() - 0.5) * 2;

      const position: [number, number, number] = [
        Math.cos(angle) * radius,
        yVariance,
        Math.sin(angle) * radius,
      ];

      const color = project.color || generateProjectColor(project.name);

      return {
        project,
        position,
        color,
      };
    });
  }, [projects]);

  return (
    <group>
      {planetData.map(({ project, position, color }) => (
        <Planet
          key={project._id}
          position={position}
          color={color}
          name={project.name}
          category={project.category}
          onClick={() => onPlanetClick(project._id)}
        />
      ))}
    </group>
  );
};

