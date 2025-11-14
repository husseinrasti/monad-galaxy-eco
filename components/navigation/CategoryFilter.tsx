"use client";

import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const CategoryFilter = ({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) => {
  const categories = useQuery(api.categories.list);
  const allProjects = useQuery(api.projects.list);

  if (!categories || !allProjects) {
    return null;
  }

  const allCategories = [
    { _id: "all" as any, name: "All", slug: "all", projectCount: allProjects.length, _creationTime: 0 },
    ...categories,
  ];

  return (
    <div className="fixed top-16 left-0 right-0 z-40 bg-monad-black/80 backdrop-blur-md border-b border-monad-purple/20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {allCategories.map((category, index) => {
            const isSelected = selectedCategory === category.slug;
            
            return (
              <motion.button
                key={category.slug}
                type="button"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onCategoryChange(category.slug)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg
                  whitespace-nowrap transition-all duration-300
                  ${
                    isSelected
                      ? "bg-monad-purple text-white"
                      : "bg-monad-purple/10 text-monad-light/80 hover:bg-monad-purple/20"
                  }
                `}
              >
                <span className="font-medium">{category.name}</span>
                <span
                  className={`
                    text-xs px-2 py-0.5 rounded-full
                    ${
                      isSelected
                        ? "bg-white/20"
                        : "bg-monad-purple/20"
                    }
                  `}
                >
                  {category.projectCount}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

