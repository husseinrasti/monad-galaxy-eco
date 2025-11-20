// This script processes monad_ecosystem.json and seeds the Convex database
// Run with: npx ts-node scripts/generateSeedData.ts

import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";

interface EcosystemProject {
  name: string;
  description: string;
  category: string[];
  logo: string;
  twitter?: string;
  website?: string;
  tags: string;
  live?: boolean;
  addresses?: { name: string; address: string }[];
  github?: string;
  docs?: string;
}

interface Task {
  id: string;
  label: string;
  url: string;
  boxType: "blue" | "purple" | "gold";
  xp: number;
}

interface SeedProject {
  name: string;
  description: string;
  category: string[];
  logo: string;
  website: string;
  twitter: string;
  tags: string;
  live: boolean;
  addresses: { name: string; address: string }[];
  github: string;
  docs: string;
  color: string;
  planetSize: 1 | 2 | 3;
  order: number;
  tasks: Task[];
}

const colors = [
  "#6E54FF", // Monad Primary Purple
  "#FF8EE4", // Secondary Pink
  "#85E6FF", // Secondary Cyan
  "#B9E3F9", // Secondary Light Blue
  "#FFAE45", // Secondary Orange
  "#00FF94", // Green
  "#9D4EDD", // Violet
  "#FF6B9D", // Rose
  "#3DDC97", // Teal
  "#FF6F3C", // Orange
];

const generateColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const xpValueMap = {
  blue: 3,
  purple: 6,
  gold: 12,
};

const getRandomPlanetSize = (): 1 | 2 | 3 => {
  const rand = Math.random();
  if (rand < 0.4) return 1; // 40% small
  if (rand < 0.8) return 2; // 40% medium
  return 3; // 20% large
};

const generateTasks = (project: EcosystemProject): Task[] => {
  const tasks: Task[] = [];

  const addTask = (label: string, url: string, possibleBoxTypes: ("blue" | "purple" | "gold")[]) => {
    const boxType = possibleBoxTypes[Math.floor(Math.random() * possibleBoxTypes.length)];
    tasks.push({
      id: crypto.randomUUID(),
      label,
      url,
      boxType,
      xp: xpValueMap[boxType],
    });
  };

  // Rule 1: twitter
  if (project.twitter && project.twitter.trim() !== "") {
    addTask("Visit Twitter", project.twitter, ["gold", "purple"]);
  }

  // Rule 2: website
  if (project.website && project.website.trim() !== "") {
    addTask("Visit Website", project.website, ["gold", "blue"]);
  }

  // Rule 3: github
  if (project.github && project.github.trim() !== "") {
    addTask("Visit GitHub", project.github, ["purple", "blue"]);
  }

  // Rule 4: docs
  if (project.docs && project.docs.trim() !== "") {
    addTask("Read Docs", project.docs, ["gold", "purple", "blue"]);
  }

  return tasks;
};

const main = () => {
  // Read the ecosystem JSON
  const ecosystemPath = path.join(process.cwd(), "monad_ecosystem.json");
  if (!fs.existsSync(ecosystemPath)) {
    console.error(`❌ Error: monad_ecosystem.json not found at ${ecosystemPath}`);
    process.exit(1);
  }
  
  const rawData = fs.readFileSync(ecosystemPath, "utf-8");
  const ecosystemProjects: EcosystemProject[] = JSON.parse(rawData);

  console.log(`📊 Processing ${ecosystemProjects.length} projects...`);

  // Generate seed data
  const seedProjects: SeedProject[] = ecosystemProjects.map((project) => {
    // Normalize category names (trim, remove whitespace from ends)
    const normalizedCategories = (project.category || []).map(c => c.trim());

    return {
      name: project.name,
      description: project.description || "",
      category: normalizedCategories,
      logo: project.logo || "",
      website: project.website || "",
      twitter: project.twitter || "",
      tags: project.tags || "",
      live: project.live || false,
      addresses: project.addresses || [],
      github: project.github || "",
      docs: project.docs || "",
      color: generateColor(project.name),
      planetSize: getRandomPlanetSize(),
      order: Math.floor(Math.random() * 5) + 1,
      tasks: generateTasks(project),
    };
  });

  // Write seed data to JSON file
  const outputPath = path.join(process.cwd(), "scripts", "seedData.json");
  fs.writeFileSync(outputPath, JSON.stringify(seedProjects, null, 2));

  console.log(`✅ Generated seed data for ${seedProjects.length} projects`);
  console.log(`✅ Output: ${outputPath}`);
  console.log(
    `\n📝 Next steps:\n` +
      `1. Make sure Convex is running: npx convex dev\n` +
      `2. Run the seed script: npm run seed\n` +
      `   OR use the Convex dashboard to run seed:seedProjects mutation\n`
  );
};

main();
