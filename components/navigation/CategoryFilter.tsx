"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Menu, X } from "lucide-react";

interface CategoryFilterProps {
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

export const CategoryFilter = ({
  selectedCategories,
  onCategoriesChange,
}: CategoryFilterProps) => {
  const categories = useQuery(api.categories.list);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  const CategoryContent = () => (
    <div className="p-4 md:p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-monad-purple">
          Categories
        </h3>
        {/* Close button for mobile */}
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="md:hidden text-monad-light/60 hover:text-monad-light transition-colors"
          aria-label="Close menu"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="space-y-2 max-h-[calc(100vh-8rem)] md:max-h-none overflow-y-auto">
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
  );

  return (
    <>
      {/* Mobile menu button - fixed at top left */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="md:hidden fixed left-4 top-20 z-50 p-3 rounded-lg bg-monad-purple/20 backdrop-blur-md border border-monad-purple/30 hover:bg-monad-purple/30 transition-all"
        aria-label="Open categories menu"
      >
        <Menu className="w-5 h-5 text-monad-light" />
      </button>

      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden md:block fixed left-0 top-16 bottom-0 w-64 z-40 bg-monad-black/90 backdrop-blur-md border-r border-monad-purple/20 overflow-y-auto">
        <CategoryContent />
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] z-50 bg-monad-black/95 backdrop-blur-md border-r border-monad-purple/20 overflow-y-auto"
            >
              <div className="pt-20">
                <CategoryContent />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

