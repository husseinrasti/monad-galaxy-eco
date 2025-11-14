"use client";

import { useState, useCallback } from "react";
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
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const projects = useQuery(api.projects.listByCategory, { category: selectedCategory });

  const handlePlanetClick = useCallback((projectId: string) => {
    window.open(`/project/${projectId}`, "_blank");
  }, []);

  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  return (
    <>
      <CategoryFilter
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
      />
      <GalaxyView 
        projects={projects ?? []} 
        isLoading={!projects}
        onPlanetClick={handlePlanetClick} 
      />
    </>
  );
};

