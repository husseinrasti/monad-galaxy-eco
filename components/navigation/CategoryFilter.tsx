"use client";

import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Check } from "lucide-react";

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
    <div className="fixed top-16 left-0 right-0 z-40 bg-monad-black/90 backdrop-blur-md border-b border-monad-purple/20">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        {/* Title - hidden on mobile for space */}
        <h3 className="hidden sm:block text-sm font-semibold text-monad-purple mb-3">
          Categories
        </h3>
        
        {/* Horizontal scrollable pill container */}
        <div className="relative">
          <div 
            className="flex gap-2 sm:gap-3 overflow-x-auto scrollbar-hide pb-2 sm:pb-0"
            style={{
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            {categories.map((category, index) => {
              const isSelected = selectedCategories.includes(category.slug);
              
              return (
                <motion.button
                  key={category.slug}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    delay: index * 0.03,
                    duration: 0.2
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleToggleCategory(category.slug)}
                  className={`
                    flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5
                    rounded-full whitespace-nowrap flex-shrink-0
                    font-medium text-xs sm:text-sm
                    transition-all duration-300 ease-in-out
                    ${
                      isSelected
                        ? 'bg-monad-purple text-white shadow-lg shadow-monad-purple/30 border-2 border-monad-purple'
                        : 'bg-monad-black/40 text-monad-light/70 border-2 border-monad-purple/30 hover:border-monad-purple/50 hover:bg-monad-purple/10 hover:text-monad-light'
                    }
                  `}
                >
                  {/* Checkmark indicator for selected state */}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 180 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    >
                      <Check className="w-3 h-3 sm:w-4 sm:h-4" strokeWidth={3} />
                    </motion.div>
                  )}
                  
                  {/* Category name */}
                  <span>{category.name}</span>
                  
                  {/* Project count bubble */}
                  <span 
                    className={`
                      flex items-center justify-center
                      min-w-[20px] h-5 px-1.5 rounded-full
                      text-[10px] sm:text-xs font-bold
                      transition-colors duration-300
                      ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-monad-purple/20 text-monad-purple'
                      }
                    `}
                  >
                    {category.projectCount}
                  </span>
                </motion.button>
              );
            })}
          </div>
          
          {/* Fade gradient on mobile to indicate scrollability */}
          <div className="md:hidden absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-monad-black/90 to-transparent pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

