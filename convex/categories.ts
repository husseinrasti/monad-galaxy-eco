import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("categories"),
      _creationTime: v.number(),
      name: v.string(),
      slug: v.string(),
      projectCount: v.number(),
    })
  ),
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    return categories;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    projectCount: v.number(),
  },
  returns: v.id("categories"),
  handler: async (ctx, args) => {
    const categoryId = await ctx.db.insert("categories", {
      name: args.name,
      slug: args.slug,
      projectCount: args.projectCount,
    });
    return categoryId;
  },
});

export const updateProjectCount = mutation({
  args: {
    slug: v.string(),
    projectCount: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const category = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    
    if (category) {
      await ctx.db.patch(category._id, {
        projectCount: args.projectCount,
      });
    }
    return null;
  },
});

export const deleteAll = mutation({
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

