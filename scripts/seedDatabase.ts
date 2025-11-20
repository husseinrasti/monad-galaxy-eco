// This script directly seeds the Convex database
// Run with: npm run seed (after running npx convex dev)

import { config } from "dotenv";
import { ConvexHttpClient } from "convex/browser";
import * as fs from "fs";
import * as path from "path";
import { api } from "../convex/_generated/api";

// Load environment variables from .env.local
config({ path: ".env.local" });

interface SeedProject {
  name: string;
  description: string;
  category: string[];
  logo: string;
  twitter: string;
  website: string;
  tags: string;
  live: boolean;
  addresses: { name: string; address: string }[];
  github: string;
  docs: string;
  color: string;
  planetSize: 1 | 2 | 3;
  order: number;
  tasks: Array<{
    id: string;
    label: string;
    url: string;
    boxType: "blue" | "purple" | "gold";
    xp: number;
  }>;
}

const main = async () => {
  // Get Convex URL from environment
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!convexUrl) {
    console.error("❌ Error: NEXT_PUBLIC_CONVEX_URL not found in environment");
    console.log(
      "💡 Make sure you have a .env.local file with NEXT_PUBLIC_CONVEX_URL"
    );
    process.exit(1);
  }

  console.log(`🔗 Connecting to Convex: ${convexUrl}`);

  const client = new ConvexHttpClient(convexUrl);

  // Read the generated seed data
  const seedDataPath = path.join(process.cwd(), "scripts", "seedData.json");

  if (!fs.existsSync(seedDataPath)) {
    console.error("❌ Error: seedData.json not found");
    console.log("💡 Run: npx ts-node scripts/generateSeedData.ts first");
    process.exit(1);
  }

  const seedData: SeedProject[] = JSON.parse(
    fs.readFileSync(seedDataPath, "utf-8")
  );

  console.log(`📊 Found ${seedData.length} projects to seed`);

  try {
    // Clear existing projects (optional - comment out if you want to keep existing data)
    console.log("🗑️  Clearing existing projects...");
    await client.mutation(api.seed.clearProjects, {});

    // Seed projects in batches to avoid timeout
    const batchSize = 10;
    let seededCount = 0;

    for (let i = 0; i < seedData.length; i += batchSize) {
      const batch = seedData.slice(i, i + batchSize);
      console.log(
        `📦 Seeding batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(
          seedData.length / batchSize
        )} (${batch.length} projects)...`
      );

      await client.mutation(api.seed.seedProjects, {
        projects: batch,
      });

      seededCount += batch.length;
      console.log(`   ✅ ${seededCount}/${seedData.length} projects seeded`);
    }

    console.log(`\n🎉 Success! Seeded ${seededCount} projects to Convex`);
    
    // Seed categories based on projects
    console.log("\n📂 Seeding categories...");
    await client.mutation(api.seed.seedCategories, {});
    console.log("✅ Categories seeded successfully!");
    
    console.log(`\n🚀 Next steps:`);
    console.log(`   1. Start the app: npm run dev`);
    console.log(`   2. Open: http://localhost:3000`);
    console.log(`   3. Explore the galaxy! 🌌`);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

main();
