import { mutation } from "./_generated/server";
import { v } from "convex/values";

// This mutation will be used to seed the database with initial project data
export const seedProjects = mutation({
  args: {
    projects: v.array(
      v.object({
        name: v.string(),
        description: v.string(),
        category: v.array(v.string()),
        logo: v.string(),
        website: v.string(),
        twitter: v.string(),
        tags: v.string(),
        live: v.boolean(),
        addresses: v.array(
          v.object({
            name: v.string(),
            address: v.string(),
          })
        ),
        github: v.string(),
        docs: v.string(),
        color: v.string(),
        planetSize: v.union(v.literal(1), v.literal(2), v.literal(3)),
        order: v.number(),
        tasks: v.array(
          v.object({
            id: v.string(),
            label: v.string(),
            url: v.string(),
            boxType: v.union(v.literal("blue"), v.literal("purple"), v.literal("gold")),
            xp: v.number(),
          })
        ),
      })
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const project of args.projects) {
      await ctx.db.insert("projects", project);
    }
    return null;
  },
});

export const seedCategories = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    // Get all projects
    const projects = await ctx.db.query("projects").collect();
    
    // Extract all unique categories
    const categoryMap = new Map<string, number>();
    
    for (const project of projects) {
      for (const category of project.category) {
        const count = categoryMap.get(category) || 0;
        categoryMap.set(category, count + 1);
      }
    }
    
    // Delete existing categories
    const existingCategories = await ctx.db.query("categories").collect();
    for (const category of existingCategories) {
      await ctx.db.delete(category._id);
    }
    
    // Create new categories
    for (const [name, count] of categoryMap.entries()) {
      const slug = name.toLowerCase().replace(/\s+/g, "-");
      await ctx.db.insert("categories", {
        name,
        slug,
        projectCount: count,
      });
    }
    
    return null;
  },
});

export const clearProjects = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").collect();
    for (const project of projects) {
      await ctx.db.delete(project._id);
    }
    return null;
  },
});

export const clearCategories = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    for (const category of categories) {
      await ctx.db.delete(category._id);
    }
    return null;
  },
});

