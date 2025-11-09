"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/navigation/Navbar";
import { motion } from "framer-motion";

// Dynamically import GalaxyScene with SSR disabled (React Three Fiber doesn't support SSR)
const GalaxyScene = dynamic(
  () => import("@/components/galaxy/GalaxyScene").then((mod) => mod.GalaxyScene),
  { ssr: false }
);

export default function Home() {
  const router = useRouter();
  const projects = useQuery(api.projects.list);

  const handlePlanetClick = (projectId: string) => {
    router.push(`/project/${projectId}`);
  };

  if (!projects) {
    return (
      <div className="w-full h-screen flex items-center justify-center galaxy-bg">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-monad-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-monad-light/60">Loading Monad Galaxy...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="relative w-full h-screen overflow-hidden galaxy-bg">
      <Navbar />

      {/* Welcome overlay */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute inset-0 z-40 flex items-center justify-center bg-monad-black pointer-events-none"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <h1 className="text-6xl font-heading font-bold text-monad-purple mb-4 glow-purple">
            Monad Galaxy
          </h1>
          <p className="text-xl text-monad-light/80">
            Explore the Monad Ecosystem
          </p>
        </motion.div>
      </motion.div>

      {/* Instructions */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-30 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5, duration: 0.8 }}
          className="bg-monad-black/50 backdrop-blur-md border border-monad-purple/30 rounded-lg px-6 py-3"
        >
          <p className="text-monad-light/80 text-sm">
            <span className="font-semibold">Drag</span> to rotate •{" "}
            <span className="font-semibold">Scroll</span> to zoom •{" "}
            <span className="font-semibold">Click</span> planets to explore
          </p>
        </motion.div>
      </div>

      {/* Project counter */}
      <div className="absolute top-20 right-8 z-30">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 2, duration: 0.8 }}
          className="bg-monad-black/50 backdrop-blur-md border border-monad-purple/30 rounded-lg px-4 py-2"
        >
          <p className="text-monad-light/60 text-sm">
            <span className="text-monad-purple font-semibold text-2xl">
              {projects.length}
            </span>{" "}
            Projects
          </p>
        </motion.div>
      </div>

      {/* Galaxy Scene */}
      <GalaxyScene projects={projects} onPlanetClick={handlePlanetClick} />
    </main>
  );
}

