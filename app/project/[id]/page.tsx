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
import { Id } from "@/convex/_generated/dataModel";
import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { ProjectPlanet } from "@/components/project/ProjectPlanet";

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

      <div className="flex h-screen pt-16">
        {/* Left Panel - Project Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-[35%] overflow-y-auto p-8 space-y-6"
        >
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={handleBack}
            className="text-monad-light/60 hover:text-monad-light"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Galaxy
          </Button>

          {/* Project Info Card */}
          <Card className="border-monad-purple/30">
            <CardHeader>
              {/* Project Logo */}
              {project.logo && (
                <div className="mb-4">
                  <img
                    src={project.logo}
                    alt={project.name}
                    className="w-24 h-24 rounded-lg border-2 border-monad-purple/30"
                  />
                </div>
              )}

              {/* Project Name */}
              <CardTitle className="text-3xl font-heading text-monad-light mb-3">
                {project.name}
              </CardTitle>

              {/* Categories */}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.category.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 rounded-full bg-monad-purple/20 text-monad-purple text-xs font-medium"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Links */}
              <div className="flex gap-2 mb-4">
                {project.twitter && (
                  <Button variant="outline" size="icon" asChild>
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
                  <Button variant="outline" size="icon" asChild>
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

              {/* Description */}
              <p className="text-monad-light/80 leading-relaxed text-sm">
                {project.description}
              </p>
            </CardHeader>

            {/* Progress Stats */}
            {isSignedIn && (
              <CardContent className="border-t border-monad-purple/20">
                <div className="space-y-4">
                  <div>
                    <p className="text-monad-light/60 text-sm mb-1">Progress</p>
                    <p className="text-2xl font-bold text-monad-purple">
                      {completedTasks.length} / {project.tasks.length}
                    </p>
                    <div className="mt-2 w-full bg-monad-purple/20 rounded-full h-2">
                      <div
                        className="bg-monad-purple h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            project.tasks.length > 0
                              ? (completedTasks.length / project.tasks.length) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-monad-light/60 text-sm mb-1">XP Earned</p>
                    <p className="text-2xl font-bold text-monad-purple">
                      {xpEarned}
                    </p>
                  </div>
                  {allTasksCompleted && (
                    <div className="flex items-center gap-2 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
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

          {/* Sign-in prompt if not authenticated */}
          {!isSignedIn && project.tasks.length > 0 && (
            <Card className="border-monad-purple/30 bg-monad-purple/10">
              <CardContent className="py-6 text-center">
                <p className="text-monad-light text-sm">
                  Sign in to track your progress and earn badges!
                </p>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card className="border-monad-purple/30">
            <CardContent className="py-4">
              <h3 className="text-monad-light font-semibold mb-2">
                How to Complete Tasks
              </h3>
              <ul className="text-monad-light/60 text-sm space-y-2">
                <li>• Click on any task marker on the planet</li>
                <li>• Complete the task at the destination</li>
                <li>• Return to see your progress updated</li>
                <li>• Complete all tasks to earn the project badge!</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Panel - 3D Planet Scene */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex-1 relative"
        >
          {project.tasks.length > 0 ? (
            <Canvas shadows>
              <PerspectiveCamera makeDefault position={[0, 0, 3]} />
              <OrbitControls
                enablePan={false}
                minDistance={2}
                maxDistance={4}
                enableDamping
                dampingFactor={0.05}
              />

              {/* Lighting */}
              <ambientLight intensity={0.4} />
              <directionalLight
                position={[5, 5, 5]}
                intensity={1.2}
                castShadow
              />
              <directionalLight position={[-5, -5, -5]} intensity={0.5} />

              {/* Project Planet with Tasks */}
              <Suspense fallback={null}>
                <ProjectPlanet
                  color={project.color}
                  logo={project.logo}
                  tasks={project.tasks}
                  completedTasks={completedTasks}
                  onTaskClick={handleTaskClick}
                  completingTaskId={completingTaskId}
                />
              </Suspense>
            </Canvas>
          ) : (
            <div className="flex items-center justify-center h-full">
              <Card className="border-monad-purple/30">
                <CardContent className="py-12 px-8 text-center">
                  <p className="text-monad-light/60">
                    No tasks available for this project yet.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}

