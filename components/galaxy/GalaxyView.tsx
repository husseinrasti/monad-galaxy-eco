"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GalaxyScene from "./GalaxyScene";
import type { Doc } from "@/convex/_generated/dataModel";

interface GalaxyViewProps {
  projects: Array<Doc<"projects">>;
  isLoading: boolean;
  onPlanetClick: (projectId: string) => void;
}

export const GalaxyView = memo(function GalaxyView({ projects, isLoading, onPlanetClick }: GalaxyViewProps) {
  return (
    <>
      {/* Loading overlay - shown when data is loading */}
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-monad-black pointer-events-none">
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
      )}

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
          <h1 className="text-6xl font-heading font-bold text-monad-purple mb-4">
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
      <div className="absolute top-28 right-8 z-30">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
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
      <GalaxyScene projects={projects} onPlanetClick={onPlanetClick} />
    </>
  );
});

