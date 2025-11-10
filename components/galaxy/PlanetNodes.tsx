// @ts-nocheck
"use client";

import { useMemo } from "react";
import { Planet } from "./Planet";
import { OrbitRing } from "./OrbitRing";
import { Doc } from "@/convex/_generated/dataModel";
import { generateProjectColor } from "@/lib/utils";

interface PlanetNodesProps {
  projects: Array<Doc<"projects">>;
  onPlanetClick: (projectId: string) => void;
}

export const PlanetNodes = ({ projects, onPlanetClick }: PlanetNodesProps) => {
  const orbitRings = useMemo(() => {
    // Group projects by primary category
    const categoryMap = new Map<string, Array<Doc<"projects">>>();
    
    projects.forEach((project) => {
      const primaryCategory = project.category[0] || "Other";
      if (!categoryMap.has(primaryCategory)) {
        categoryMap.set(primaryCategory, []);
      }
      categoryMap.get(primaryCategory)!.push(project);
    });

    // Convert to array and sort by category name for determinism
    const sortedCategories = Array.from(categoryMap.entries()).sort((a, b) => 
      a[0].localeCompare(b[0])
    );

    // Assign orbit radii: 4, 6, 8, 10, 12, etc.
    return sortedCategories.map(([category, projectsInRing], ringIndex) => {
      const radius = 4 + ringIndex * 2;
      
      // Deterministic angular offset per ring based on category hash
      let categoryHash = 0;
      for (let i = 0; i < category.length; i++) {
        categoryHash = category.charCodeAt(i) + ((categoryHash << 5) - categoryHash);
      }
      const ringAngleOffset = ((categoryHash % 100) / 100) * Math.PI * 2;
      
      // Deterministic rotation speed based on ring index
      const baseSpeed = 0.001;
      const speedVariation = ((ringIndex % 3) - 1) * 0.0003;
      const rotationSpeed = baseSpeed + speedVariation;

      // Position planets evenly around the ring
      const planetsData = projectsInRing.map((project, idx) => {
        const angle = (idx / projectsInRing.length) * Math.PI * 2 + ringAngleOffset;
        
        const position: [number, number, number] = [
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius,
        ];

        const color = project.color || generateProjectColor(project.name);

        return {
          project,
          position,
          color,
          logo: project.logo,
        };
      });

      return {
        radius,
        rotationSpeed,
        category,
        planetsData,
      };
    });
  }, [projects]);

  return (
    <group>
      {orbitRings.map(({ radius, rotationSpeed, category, planetsData }) => (
        <OrbitRing key={category} radius={radius} rotationSpeed={rotationSpeed}>
          {planetsData.map(({ project, position, color, logo }) => (
            <Planet
              key={project._id}
              position={position}
              color={color}
              logo={logo}
              name={project.name}
              category={project.category}
              onClick={() => onPlanetClick(project._id)}
            />
          ))}
        </OrbitRing>
      ))}
    </group>
  );
};

