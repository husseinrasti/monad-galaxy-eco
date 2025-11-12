"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GalaxyView } from "@/components/galaxy/GalaxyView";

export const HomeClient = () => {
  const router = useRouter();
  const projects = useQuery(api.projects.list);

  const handlePlanetClick = (projectId: string) => {
    window.open(`/project/${projectId}`, "_blank");
  };

  if (!projects) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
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

  return <GalaxyView projects={projects} onPlanetClick={handlePlanetClick} />;
};

