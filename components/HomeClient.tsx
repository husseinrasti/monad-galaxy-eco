"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/navigation/CategoryFilter";
import type { Doc } from "@/convex/_generated/dataModel";

// Dynamically import only GalaxyView with SSR disabled
// This ensures it's loaded once and stays mounted
const GalaxyView = dynamic(
  () => import("@/components/galaxy/GalaxyView").then((mod) => ({ default: mod.GalaxyView })),
  { 
    ssr: false,
    loading: () => null
  }
);

export const HomeClient = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [lastValidProjects, setLastValidProjects] = useState<Array<Doc<"projects">>>([]);
  const hasLoadedOnce = useRef(false);
  const projects = useQuery(api.projects.listByCategories, { categories: selectedCategories });

  // Update lastValidProjects whenever we get a valid response
  useEffect(() => {
    if (projects && projects.length >= 0) {
      setLastValidProjects(projects);
    }
  }, [projects]);

  const handlePlanetClick = useCallback((projectId: string) => {
    window.open(`/project/${projectId}`, "_blank");
  }, []);

  const handleCategoriesChange = useCallback((categories: string[]) => {
    setSelectedCategories(categories);
  }, []);

  // Track if we've loaded once to determine initial loading state
  const isInitialLoading = !projects && !hasLoadedOnce.current;
  if (projects && !hasLoadedOnce.current) {
    hasLoadedOnce.current = true;
  }

  // Always use lastValidProjects as fallback to prevent disappearing planets
  const displayProjects = projects ?? lastValidProjects;

  return (
    <>
      <CategoryFilter
        selectedCategories={selectedCategories}
        onCategoriesChange={handleCategoriesChange}
      />
      <GalaxyView 
        projects={displayProjects} 
        isLoading={isInitialLoading}
        onPlanetClick={handlePlanetClick} 
      />
    </>
  );
};

