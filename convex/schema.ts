import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  projects: defineTable({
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
  }).index("by_name", ["name"])
    .index("by_order", ["order"]),

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    projectCount: v.number(),
  })
    .index("by_name", ["name"])
    .index("by_slug", ["slug"]),

  userProgress: defineTable({
    userId: v.string(),
    projectId: v.id("projects"),
    completedTasks: v.array(v.string()),
    xpEarned: v.number(),
    badgeEarned: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_project", ["userId", "projectId"]),
});

