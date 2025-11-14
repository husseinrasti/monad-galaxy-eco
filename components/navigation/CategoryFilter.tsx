"use client";

import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface CategoryFilterProps {
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

export const CategoryFilter = ({
  selectedCategories,
  onCategoriesChange,
}: CategoryFilterProps) => {
  const categories = useQuery(api.categories.list);

  if (!categories) {
    return null;
  }

  const handleToggleCategory = (slug: string) => {
    if (selectedCategories.includes(slug)) {
      onCategoriesChange(selectedCategories.filter(s => s !== slug));
    } else {
      onCategoriesChange([...selectedCategories, slug]);
    }
  };

  return (
    <div className="fixed left-0 top-16 bottom-0 w-64 z-40 bg-monad-black/90 backdrop-blur-md border-r border-monad-purple/20 overflow-y-auto">
      <div className="p-4">
        <h3 className="text-lg font-semibold text-monad-purple mb-4">
          Categories
        </h3>
        <div className="space-y-2">
          {categories.map((category, index) => {
            const isSelected = selectedCategories.includes(category.slug);
            
            return (
              <motion.label
                key={category.slug}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-300 hover:bg-monad-purple/10"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleToggleCategory(category.slug)}
                  className="w-4 h-4 rounded border-monad-purple/50 bg-monad-black/50 text-monad-purple focus:ring-monad-purple focus:ring-offset-0"
                />
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm text-monad-light/80 font-medium">
                    {category.name}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-monad-purple/20 text-monad-light/60">
                    {category.projectCount}
                  </span>
                </div>
              </motion.label>
            );
          })}
        </div>
      </div>
    </div>
  );
};

