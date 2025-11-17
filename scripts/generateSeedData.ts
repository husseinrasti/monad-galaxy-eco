// This script processes monad_ecosystem.json and seeds the Convex database
// Run with: npx ts-node scripts/generateSeedData.ts

import * as fs from "fs";
import * as path from "path";

interface EcosystemProject {
  name: string;
  description: string;
  category: string[];
  logo: string;
  twitter: string;
  website: string;
  tags: string;
}

interface Task {
  id: string;
  label: string;
  url: string;
  boxType: "blue" | "purple" | "gold";
  xpValue: number;
}

interface SeedProject {
  name: string;
  description: string;
  category: string[];
  logo: string;
  twitter: string;
  website: string;
  tags: string;
  color: string;
  planetSize: 1 | 2 | 3;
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

const boxTypes: Array<"blue" | "purple" | "gold"> = ["blue", "purple", "gold"];
const xpValueMap = {
  blue: 10,
  purple: 25,
  gold: 50,
};

const getRandomBoxType = (): "blue" | "purple" | "gold" => {
  const rand = Math.random();
  if (rand < 0.5) return "blue"; // 50% chance
  if (rand < 0.85) return "purple"; // 35% chance
  return "gold"; // 15% chance
};

const getRandomPlanetSize = (): 1 | 2 | 3 => {
  const rand = Math.random();
  if (rand < 0.4) return 1; // 40% small
  if (rand < 0.8) return 2; // 40% medium
  return 3; // 20% large
};

const generateTasks = (project: EcosystemProject): Task[] => {
  const tasks: Task[] = [];

  // Task 1: Follow on Twitter (if available)
  if (project.twitter) {
    const boxType = getRandomBoxType();
    tasks.push({
      id: `${project.name.toLowerCase().replace(/\s+/g, "-")}-twitter`,
      label: `Follow ${project.name} on Twitter`,
      url: project.twitter,
      boxType,
      xpValue: xpValueMap[boxType],
    });
  }

  // Task 2: Visit website (if available)
  if (project.website) {
    const boxType = getRandomBoxType();
    tasks.push({
      id: `${project.name.toLowerCase().replace(/\s+/g, "-")}-website`,
      label: `Visit ${project.name} Website`,
      url: project.website,
      boxType,
      xpValue: xpValueMap[boxType],
    });
  }

  // Task 3: Explore project (always add at least one task)
  if (tasks.length === 0) {
    const boxType = getRandomBoxType();
    // If no twitter or website, use twitter or a default
    tasks.push({
      id: `${project.name.toLowerCase().replace(/\s+/g, "-")}-explore`,
      label: `Learn about ${project.name}`,
      url: project.twitter || "https://monad.xyz",
      boxType,
      xpValue: xpValueMap[boxType],
    });
  } else {
    const boxType = getRandomBoxType();
    // Add exploration task
    tasks.push({
      id: `${project.name.toLowerCase().replace(/\s+/g, "-")}-explore`,
      label: `Explore ${project.name} Ecosystem`,
      url: project.website || project.twitter || "https://monad.xyz",
      boxType,
      xpValue: xpValueMap[boxType],
    });
  }

  return tasks;
};

const main = () => {
  // Read the ecosystem JSON
  const ecosystemPath = path.join(process.cwd(), "monad_ecosystem.json");
  const rawData = fs.readFileSync(ecosystemPath, "utf-8");
  const ecosystemProjects: EcosystemProject[] = JSON.parse(rawData);

  console.log(`📊 Processing ${ecosystemProjects.length} projects...`);

  // Generate seed data
  const seedProjects: SeedProject[] = ecosystemProjects.map((project) => ({
    name: project.name,
    description: project.description,
    category: project.category,
    logo: project.logo,
    twitter: project.twitter,
    website: project.website,
    tags: project.tags,
    color: generateColor(project.name),
    planetSize: getRandomPlanetSize(),
    tasks: generateTasks(project),
  }));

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

