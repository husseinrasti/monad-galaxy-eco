import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("projects"),
      _creationTime: v.number(),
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
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").withIndex("by_order").collect();
    return projects;
  },
});

export const getById = query({
  args: { projectId: v.id("projects") },
  returns: v.union(
    v.object({
      _id: v.id("projects"),
      _creationTime: v.number(),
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
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    return project;
  },
});

export const listByCategory = query({
  args: { categories: v.array(v.string()) },
  returns: v.array(
    v.object({
      _id: v.id("projects"),
      _creationTime: v.number(),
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
  handler: async (ctx, args) => {
    const allProjects = await ctx.db.query("projects").withIndex("by_order").collect();
    
    if (args.categories.length === 0) {
      return allProjects;
    }
    
    // Normalize selected categories to slugs
    const normalizedCategories = args.categories.map(cat => 
      cat.toLowerCase().replace(/\s+/g, "-")
    );
    
    const filteredProjects = allProjects.filter((project) => {
      return project.category.some((cat) => {
        const catSlug = cat.toLowerCase().replace(/\s+/g, "-");
        return normalizedCategories.includes(catSlug);
      });
    });
    
    return filteredProjects;
  },
});

export const listByCategories = query({
  args: { 
    categories: v.array(v.string()),
    live: v.optional(v.boolean()),
  },
  returns: v.array(
    v.object({
      _id: v.id("projects"),
      _creationTime: v.number(),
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
  handler: async (ctx, args) => {
    let projects = await ctx.db.query("projects").withIndex("by_order").collect();

    // Filter by live status if toggle is active
    if (args.live) {
      projects = projects.filter(p => p.live === true);
    }
    
    // If no categories selected, return the potentially live-filtered projects
    if (args.categories.length === 0) {
      return projects;
    }
    
    // Normalize selected categories to slugs
    const normalizedCategories = args.categories.map(cat => 
      cat.toLowerCase().replace(/\s+/g, "-")
    );
    
    // Filter projects that have ANY of the selected categories
    const filteredProjects = projects.filter((project) => {
      return project.category.some((cat) => {
        const catSlug = cat.toLowerCase().replace(/\s+/g, "-");
        return normalizedCategories.includes(catSlug);
      });
    });
    
    return filteredProjects;
  },
});

export const create = mutation({
  args: {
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
  },
  returns: v.id("projects"),
  handler: async (ctx, args) => {
    const projectId = await ctx.db.insert("projects", {
      name: args.name,
      description: args.description,
      category: args.category,
      logo: args.logo,
      website: args.website,
      twitter: args.twitter,
      tags: args.tags,
      live: args.live,
      addresses: args.addresses,
      github: args.github,
      docs: args.docs,
      color: args.color,
      planetSize: args.planetSize,
      order: args.order,
      tasks: args.tasks,
    });
    return projectId;
  },
});
