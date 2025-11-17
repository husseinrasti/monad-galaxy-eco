"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GalaxyScene from "./GalaxyScene";
import type { Doc } from "@/convex/_generated/dataModel";

interface GalaxyViewProps {
  projects: Array<Doc<"projects">>;
  isLoading: boolean;
  onPlanetClick: (projectId: string, screenPosition: { x: number; y: number }, project: Doc<"projects">, color: string) => void;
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

      {/* Galaxy Scene - with top padding for horizontal category bar */}
      <div className="pt-20 sm:pt-24">
        <GalaxyScene projects={projects} onPlanetClick={onPlanetClick} />
      </div>
    </>
  );
});

