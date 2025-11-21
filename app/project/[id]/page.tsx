"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { Award, Globe, X, GithubIcon, FileText, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Id } from "@/convex/_generated/dataModel";
import { useState, Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { ProjectPlanet } from "@/components/project/ProjectPlanet";

export default function ProjectPage() {
  const params = useParams();
  const { user, isSignedIn } = useUser();
  const projectId = params.id as Id<"projects">;

  const project = useQuery(api.projects.getById, { projectId });
  const userProgress = useQuery(
    api.userProgress.getByUserAndProject,
    isSignedIn && user ? { userId: user.id, projectId } : "skip"
  );

  const completeTaskMutation = useMutation(api.userProgress.completeTask);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const handleTaskClick = async (taskId: string, url: string) => {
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

  const handleCopyAddress = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
      setTimeout(() => setCopiedAddress(null), 2000);
    } catch (err) {
      console.error("Failed to copy address:", err);
    }
  };

  const shortenAddress = (address: string) => {
    if (address.length <= 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Stabilize tasks array to prevent regeneration on state changes
  // Must be called before early return to maintain hook order
  const transformedTasks = useMemo(() => {
    if (!project) return [];
    return project.tasks.map(task => ({
      ...task,
      xpValue: task.xp
    }));
  }, [project]);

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

      <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen pt-16">
        {/* Left Panel - Project Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full lg:w-[35%] overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6"
        >
          {/* Project Info Card */}
          <Card className="border-monad-purple/30">
            <CardHeader>
              {/* Project Logo */}
              {project.logo && (
                <div className="mb-4">
                  <img
                    src={project.logo}
                    alt={project.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-lg border-2 border-monad-purple/30"
                  />
                </div>
              )}

              {/* Project Name */}
              <div className="flex flex-col gap-2 mb-3">
                <CardTitle className="text-2xl sm:text-3xl font-heading text-monad-light">
                  {project.name}
                </CardTitle>
                {/* Live Badge */}
                {project.live && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30 w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    Live on Mainnet
                  </span>
                )}
              </div>

              {/* Categories */}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.category.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 sm:px-3 py-1 rounded-full bg-monad-purple/20 text-monad-purple text-xs font-medium"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Links */}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.website && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={project.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Website"
                    >
                      <Globe className="h-4 w-4" />
                    </a>
                  </Button>
                )}
                {project.twitter && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={project.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter"
                    >
                      <X className="h-4 w-4" />
                    </a>
                  </Button>
                )}
                {project.github && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  </Button>
                )}
                {project.docs && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={project.docs}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Documentation"
                    >
                      <FileText className="h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>

              {/* Description */}
              <p className="text-monad-light/80 leading-relaxed text-sm sm:text-base">
                {project.description}
              </p>
            </CardHeader>

            {/* Progress Stats */}
            {isSignedIn && (
              <CardContent className="border-t border-monad-purple/20 py-4">
                <div className="space-y-4">
                  <div>
                    <p className="text-monad-light/60 text-xs sm:text-sm mb-1">Progress</p>
                    <p className="text-xl sm:text-2xl font-bold text-monad-purple">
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
                    <p className="text-monad-light/60 text-xs sm:text-sm mb-1">XP Earned</p>
                    <p className="text-xl sm:text-2xl font-bold text-monad-purple">
                      {xpEarned}
                    </p>
                  </div>
                  {allTasksCompleted && (
                    <div className="flex items-center gap-2 p-2 sm:p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                      <Award className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-500 flex-shrink-0" />
                      <span className="text-yellow-500 font-semibold text-sm sm:text-base">
                        Badge Earned!
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>

          {/* Contract Addresses Section */}
          {project.addresses && project.addresses.length > 0 && (
            <Card className="border-monad-purple/30">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-monad-light">
                  Contract Addresses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {project.addresses.map((addr, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-monad-dark/50 border border-monad-purple/20 hover:border-monad-purple/40 transition-colors"
                  >
                    <div className="flex-1 min-w-0 mr-2">
                      <p className="text-monad-light text-xs sm:text-sm font-medium mb-1">
                        {addr.name}
                      </p>
                      <p className="text-monad-light/60 text-xs font-mono truncate">
                        {shortenAddress(addr.address)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyAddress(addr.address)}
                      className="flex-shrink-0"
                      aria-label={`Copy ${addr.name} address`}
                    >
                      {copiedAddress === addr.address ? (
                        <Check className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Sign-in prompt if not authenticated */}
          {!isSignedIn && project.tasks.length > 0 && (
            <Card className="border-monad-purple/30 bg-monad-purple/10">
              <CardContent className="py-4 sm:py-6 text-center">
                <p className="text-monad-light text-xs sm:text-sm">
                  Sign in to track your progress and earn badges!
                </p>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card className="border-monad-purple/30">
            <CardContent className="py-3 sm:py-4">
              <h3 className="text-monad-light font-semibold mb-2 text-sm sm:text-base">
                How to Complete Tasks
              </h3>
              <ul className="text-monad-light/60 text-xs sm:text-sm space-y-1 sm:space-y-2">
                <li>• Find and open boxes around the planet</li>
                <li>• Each box contains a task to complete</li>
                <li>• Click on boxes to reveal and access tasks</li>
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
          className="flex-1 relative min-h-[400px] lg:min-h-0"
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
                  tasks={transformedTasks}
                  completedTasks={completedTasks}
                  onTaskClick={handleTaskClick}
                  completingTaskId={completingTaskId}
                  isSignedIn={!!isSignedIn}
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

