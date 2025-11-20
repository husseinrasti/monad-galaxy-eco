"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/navigation/CategoryFilter";
import { ProjectDialog } from "@/components/galaxy/ProjectDialog";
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
  const [isLiveSelected, setIsLiveSelected] = useState(false);
  const [lastValidProjects, setLastValidProjects] = useState<Array<Doc<"projects">>>([]);
  const hasLoadedOnce = useRef(false);
  const projects = useQuery(api.projects.listByCategories, { 
    categories: selectedCategories,
    live: isLiveSelected
  });

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Doc<"projects"> | null>(null);
  const [planetScreenPosition, setPlanetScreenPosition] = useState<{ x: number; y: number } | null>(null);
  const [planetColor, setPlanetColor] = useState<string>("#6E54FF");

  // Update lastValidProjects whenever we get a valid response
  useEffect(() => {
    if (projects && projects.length >= 0) {
      setLastValidProjects(projects);
    }
  }, [projects]);

  const handlePlanetClick = useCallback(
    (projectId: string, screenPosition: { x: number; y: number }, project: Doc<"projects">, color: string) => {
      setSelectedProject(project);
      setPlanetScreenPosition(screenPosition);
      setPlanetColor(color);
      setDialogOpen(true);
    },
    []
  );

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false);
    // Clear state after animation completes
    setTimeout(() => {
      setSelectedProject(null);
      setPlanetScreenPosition(null);
    }, 500);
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
        isLiveSelected={isLiveSelected}
        onLiveToggle={setIsLiveSelected}
      />
      <GalaxyView 
        projects={displayProjects} 
        isLoading={isInitialLoading}
        onPlanetClick={handlePlanetClick} 
      />
      <ProjectDialog
        project={selectedProject}
        isOpen={dialogOpen}
        onClose={handleCloseDialog}
        planetScreenPosition={planetScreenPosition}
        planetColor={planetColor}
      />
    </>
  );
};

