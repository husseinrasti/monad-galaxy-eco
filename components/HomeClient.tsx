"use client";

import { useState, useCallback, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/navigation/CategoryFilter";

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
  const hasLoadedOnce = useRef(false);
  const projects = useQuery(api.projects.listByCategories, { categories: selectedCategories });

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

  return (
    <>
      <CategoryFilter
        selectedCategories={selectedCategories}
        onCategoriesChange={handleCategoriesChange}
      />
      <GalaxyView 
        projects={projects ?? []} 
        isLoading={isInitialLoading}
        onPlanetClick={handlePlanetClick} 
      />
    </>
  );
};

