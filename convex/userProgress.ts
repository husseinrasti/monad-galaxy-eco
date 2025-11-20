import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getByUserAndProject = query({
  args: {
    userId: v.string(),
    projectId: v.id("projects"),
  },
  returns: v.union(
    v.object({
      _id: v.id("userProgress"),
      _creationTime: v.number(),
      userId: v.string(),
      projectId: v.id("projects"),
      completedTasks: v.array(v.string()),
      xpEarned: v.number(),
      badgeEarned: v.boolean(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const progress = await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_project", (q) =>
        q.eq("userId", args.userId).eq("projectId", args.projectId)
      )
      .unique();
    return progress;
  },
});

export const getAllByUser = query({
  args: {
    userId: v.string(),
  },
  returns: v.array(
    v.object({
      _id: v.id("userProgress"),
      _creationTime: v.number(),
      userId: v.string(),
      projectId: v.id("projects"),
      completedTasks: v.array(v.string()),
      xpEarned: v.number(),
      badgeEarned: v.boolean(),
    })
  ),
  handler: async (ctx, args) => {
    const progress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    return progress;
  },
});

export const completeTask = mutation({
  args: {
    userId: v.string(),
    projectId: v.id("projects"),
    taskId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Get existing progress
    const existingProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_project", (q) =>
        q.eq("userId", args.userId).eq("projectId", args.projectId)
      )
      .unique();

    // Get project to calculate XP and check badge
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    // Find the task definition to get XP value
    const taskDef = project.tasks.find(t => t.id === args.taskId);
    const taskXP = taskDef ? taskDef.xp : 0; // Default to 0 if task not found (shouldn't happen)

    if (existingProgress) {
      // Update existing progress
      if (!existingProgress.completedTasks.includes(args.taskId)) {
        const newCompletedTasks = [
          ...existingProgress.completedTasks,
          args.taskId,
        ];
        const newXP = existingProgress.xpEarned + taskXP;
        const badgeEarned = newCompletedTasks.length === project.tasks.length;
        const finalXP = badgeEarned ? newXP + 50 : newXP; // 50 bonus XP for completing all tasks

        await ctx.db.patch(existingProgress._id, {
          completedTasks: newCompletedTasks,
          xpEarned: finalXP,
          badgeEarned: badgeEarned,
        });
      }
    } else {
      // Create new progress entry
      const badgeEarned = project.tasks.length === 1;
      const xpEarned = badgeEarned ? taskXP + 50 : taskXP;

      await ctx.db.insert("userProgress", {
        userId: args.userId,
        projectId: args.projectId,
        completedTasks: [args.taskId],
        xpEarned: xpEarned,
        badgeEarned: badgeEarned,
      });
    }

    return null;
  },
});

export const getTotalStats = query({
  args: {
    userId: v.string(),
  },
  returns: v.object({
    totalXP: v.number(),
    totalBadges: v.number(),
    projectsStarted: v.number(),
    projectsCompleted: v.number(),
  }),
  handler: async (ctx, args) => {
    const allProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const totalXP = allProgress.reduce(
      (sum, progress) => sum + progress.xpEarned,
      0
    );
    const totalBadges = allProgress.filter(
      (progress) => progress.badgeEarned
    ).length;
    const projectsStarted = allProgress.length;
    const projectsCompleted = totalBadges;

    return {
      totalXP,
      totalBadges,
      projectsStarted,
      projectsCompleted,
    };
  },
});

