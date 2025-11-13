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
        color: v.string(),
        tasks: v.array(
          v.object({
            id: v.string(),
            label: v.string(),
            url: v.string(),
            boxType: v.union(v.literal("blue"), v.literal("purple"), v.literal("gold")),
            xpValue: v.number(),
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

