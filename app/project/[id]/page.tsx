"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { ArrowLeft, Award, ExternalLink, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskPath } from "@/components/project/TaskPath";
import { Id } from "@/convex/_generated/dataModel";
import { useState } from "react";

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const projectId = params.id as Id<"projects">;

  const project = useQuery(api.projects.getById, { projectId });
  const userProgress = useQuery(
    api.userProgress.getByUserAndProject,
    isSignedIn && user ? { userId: user.id, projectId } : "skip"
  );

  const completeTaskMutation = useMutation(api.userProgress.completeTask);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  const handleTaskClick = async (taskId: string, url: string) => {
    // Open link in new tab
    window.open(url, "_blank");

    // Mark as completed if user is signed in
    if (isSignedIn && user) {
      setCompletingTaskId(taskId);
      try {
        await completeTaskMutation({
          userId: user.id,
          projectId,
          taskId,
        });
      } finally {
        setCompletingTaskId(null);
      }
    }
  };

  const handleBack = () => {
    router.push("/");
  };

  if (!project) {
    return (
      <div className="w-full h-screen flex items-center justify-center galaxy-bg">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-monad-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-monad-light/60">Loading project...</p>
        </motion.div>
      </div>
    );
  }

  const completedTasks = userProgress?.completedTasks || [];
  const allTasksCompleted =
    project.tasks.length > 0 &&
    completedTasks.length === project.tasks.length;
  const xpEarned = userProgress?.xpEarned || 0;

  return (
    <main className="min-h-screen galaxy-bg">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-16">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-8 text-monad-light/60 hover:text-monad-light"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Galaxy
          </Button>
        </motion.div>

        {/* Project Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <Card className="border-monad-purple/30">
            <CardHeader>
              <div className="flex items-start gap-6">
                {/* Project Logo */}
                {project.logo && (
                  <div className="flex-shrink-0">
                    <img
                      src={project.logo}
                      alt={project.name}
                      className="w-20 h-20 rounded-lg border-2 border-monad-purple/30"
                    />
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <CardTitle className="text-3xl font-heading text-monad-light mb-2">
                        {project.name}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2">
                        {project.category.map((cat) => (
                          <span
                            key={cat}
                            className="px-3 py-1 rounded-full bg-monad-purple/20 text-monad-purple text-xs font-medium"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Links */}
                    <div className="flex gap-2">
                      {project.twitter && (
                        <Button
                          variant="outline"
                          size="icon"
                          asChild
                        >
                          <a
                            href={project.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Twitter"
                          >
                            <Twitter className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      {project.website && (
                        <Button
                          variant="outline"
                          size="icon"
                          asChild
                        >
                          <a
                            href={project.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Website"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="text-monad-light/80 leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>
            </CardHeader>

            {/* Progress Stats */}
            {isSignedIn && (
              <CardContent className="border-t border-monad-purple/20">
                <div className="flex items-center gap-8">
                  <div>
                    <p className="text-monad-light/60 text-sm mb-1">Progress</p>
                    <p className="text-2xl font-bold text-monad-purple">
                      {completedTasks.length} / {project.tasks.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-monad-light/60 text-sm mb-1">XP Earned</p>
                    <p className="text-2xl font-bold text-monad-purple">
                      {xpEarned}
                    </p>
                  </div>
                  {allTasksCompleted && (
                    <div className="flex items-center gap-2 ml-auto">
                      <Award className="h-6 w-6 text-yellow-500" />
                      <span className="text-yellow-500 font-semibold">
                        Badge Earned!
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        </motion.div>

        {/* Task Path */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-2xl font-heading font-bold text-monad-light mb-8">
            Task Map
          </h2>

          {project.tasks.length > 0 ? (
            <TaskPath
              tasks={project.tasks}
              completedTasks={completedTasks}
              onTaskClick={handleTaskClick}
              completingTaskId={completingTaskId}
              isSignedIn={!!isSignedIn}
            />
          ) : (
            <Card className="border-monad-purple/30">
              <CardContent className="py-12 text-center">
                <p className="text-monad-light/60">
                  No tasks available for this project yet.
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Sign-in prompt if not authenticated */}
        {!isSignedIn && project.tasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8"
          >
            <Card className="border-monad-purple/30 bg-monad-purple/10">
              <CardContent className="py-6 text-center">
                <p className="text-monad-light mb-4">
                  Sign in to track your progress and earn badges!
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </main>
  );
}

