import type { Doc } from "@/convex/_generated/dataModel";
import { generateProjectColor } from "@/lib/utils";

export interface PlanetData {
  project: Doc<"projects">;
  angle: number;
  color: string;
  logo: string | undefined;
  planetSize: 1 | 2 | 3;
}

export interface OrbitRingData {
  radius: number;
  speed: number;
  planets: PlanetData[];
}

export interface GalaxyLayout {
  rings: OrbitRingData[];
  maxRadius: number;
}

export const calculateOrbits = (projects: Doc<"projects">[]): GalaxyLayout => {
  if (!projects || projects.length === 0) {
    return { rings: [], maxRadius: 10 };
  }

  const rings: OrbitRingData[] = [];
  
  // Configuration for dynamic orbits
  // Start further out to give the core space
  const INITIAL_RADIUS = 6.0; 
  // Space between rings - adjust to prevent planet overlap (planets are ~1-2 units big max)
  const RADIUS_INCREMENT = 3.0; 
  // Starting capacity for the first ring
  const BASE_CAPACITY = 6; 
  // How much the capacity increases per ring (circumference grows linearly with radius)
  // C = 2*pi*r. If r grows by X, C grows by 2*pi*X. 
  // So linear increment of capacity is appropriate.
  const CAPACITY_INCREMENT = 4;

  let currentRadius = INITIAL_RADIUS;
  let currentCapacity = BASE_CAPACITY;
  let projectIndex = 0;

  // Sort projects if needed? For now assuming they are sorted or random is fine.
  // Maybe sort by planetSize to put bigger planets elsewhere? 
  // Requirement says "Inner orbits have fewer planets", not "smaller planets".
  
  while (projectIndex < projects.length) {
    // Determine how many projects fit in this ring
    // If it's the last batch, just put them all here if it's not waaaay too many?
    // Or just follow the capacity rule strictly.
    let count = Math.min(currentCapacity, projects.length - projectIndex);
    
    // If we have leftovers that are very few (e.g. 1 or 2) compared to capacity,
    // maybe squeeze them into this ring instead of making a new sparse ring?
    // Let's stick to strict capacity for density balance.
    
    const ringProjects = projects.slice(projectIndex, projectIndex + count);
    
    const planets: PlanetData[] = ringProjects.map((project, i) => {
      // Spread evenly
      const angle = (i / count) * Math.PI * 2;
      const color = project.color || generateProjectColor(project.name);
      
      return {
        project,
        angle,
        color,
        logo: project.logo,
        planetSize: project.planetSize || 2,
      };
    });

    // Slower rotation for outer rings (Kepler-ish but aesthetic)
    // Speed = Constant / Radius or similar
    const speed = 0.002 / Math.sqrt(currentRadius);

    rings.push({
      radius: currentRadius,
      speed,
      planets,
    });

    projectIndex += count;
    
    // Prepare for next ring
    currentRadius += RADIUS_INCREMENT;
    currentCapacity += CAPACITY_INCREMENT;
  }

  // The max radius is the radius of the last ring
  // We return the calculated radius of the *next* potential ring as a boundary,
  // or just the last ring's radius.
  // Let's use the last ring's radius + some padding.
  const maxRadius = rings.length > 0 ? rings[rings.length - 1].radius : 10;

  return { rings, maxRadius };
};

