"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Globe } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";

interface ProjectDialogProps {
  project: Doc<"projects"> | null;
  isOpen: boolean;
  onClose: () => void;
  planetScreenPosition: { x: number; y: number } | null;
  planetColor: string;
}

export const ProjectDialog = ({
  project,
  isOpen,
  onClose,
  planetScreenPosition,
  planetColor,
}: ProjectDialogProps) => {
  const [showPlanet, setShowPlanet] = useState(false);

  const handleClose = useCallback(() => {
    setShowPlanet(false);
    // Delay actual close to allow exit animation
    setTimeout(() => {
      onClose();
    }, 400);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      setShowPlanet(true);
    }
  }, [isOpen]);

  // Handle ESC key to close dialog
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey);
      return () => document.removeEventListener("keydown", handleEscKey);
    }
  }, [isOpen, handleClose]);

  if (!project) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-monad-black/80 backdrop-blur-sm z-50"
            onClick={handleClose}
          />

          {/* Animated Planet traveling into dialog */}
          {showPlanet && planetScreenPosition && (
            <motion.div
              initial={{
                position: "fixed",
                left: planetScreenPosition.x,
                top: planetScreenPosition.y,
                scale: 0.5,
                opacity: 1,
              }}
              animate={{
                left: "50%",
                top: "30%",
                scale: 1.5,
                opacity: 0.3,
              }}
              exit={{
                left: planetScreenPosition.x,
                top: planetScreenPosition.y,
                scale: 0.5,
                opacity: 1,
              }}
              transition={{
                type: "spring",
                damping: 20,
                stiffness: 100,
                duration: 0.6,
              }}
              className="z-[60] pointer-events-none"
              style={{
                transform: "translate(-50%, -50%)",
              }}
            >
              <div
                className="w-24 h-24 rounded-full blur-xl"
                style={{
                  backgroundColor: planetColor,
                  boxShadow: `0 0 60px 20px ${planetColor}`,
                }}
              />
            </motion.div>
          )}

          {/* Dialog Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 200,
              delay: 0.2,
            }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-[95%] sm:w-[90%] md:w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-monad-black/95 backdrop-blur-xl border-2 border-monad-purple/30 rounded-2xl shadow-2xl overflow-hidden">
              {/* Header with planet logo */}
              <div 
                className="relative bg-gradient-to-br from-monad-purple/20 to-transparent p-4 sm:p-6 md:p-8 border-b border-monad-purple/20 cursor-pointer hover:from-monad-purple/30 transition-all group"
                onClick={() => window.open(`/project/${project._id}`, "_blank")}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClose();
                  }}
                  className="absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 sm:p-2 rounded-full bg-monad-black/50 hover:bg-monad-black/80 transition-colors z-10"
                  aria-label="Close dialog"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-monad-light" />
                </button>

                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                  {/* Project Logo */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.3, type: "spring", damping: 15 }}
                    className="relative flex-shrink-0"
                  >
                    <div
                      className="absolute inset-0 rounded-xl sm:rounded-2xl blur-lg sm:blur-xl opacity-50"
                      style={{ backgroundColor: project.color }}
                    />
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-monad-purple/30 bg-monad-dark/80">
                      <img
                        src={project.logo}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </motion.div>

                  {/* Project Info */}
                  <div className="flex-1 text-center sm:text-left w-full sm:w-auto">
                    <motion.h2
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-monad-light mb-2 sm:mb-3 flex items-center justify-center sm:justify-start gap-2"
                    >
                      {project.name}
                      <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-monad-light/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.h2>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.45 }}
                      className="flex flex-wrap gap-2 items-center justify-center sm:justify-start"
                    >
                      {project.category.map((cat) => (
                        <span
                          key={cat}
                          className="px-2 sm:px-3 py-0.5 sm:py-1 bg-monad-purple/20 border border-monad-purple/30 rounded-full text-[10px] sm:text-xs text-monad-light/80"
                        >
                          {cat}
                        </span>
                      ))}
                      
                      {/* Icon Links */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex gap-1.5 sm:gap-2 ml-0 sm:ml-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.website && (
                          <a
                            href={project.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 sm:p-2 rounded-full bg-monad-purple/20 hover:bg-monad-purple/40 border border-monad-purple/30 hover:border-monad-purple/50 transition-all"
                            aria-label="Visit Website"
                          >
                            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-monad-light" />
                          </a>
                        )}
                        {project.twitter && (
                          <a
                            href={project.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 sm:p-2 rounded-full bg-monad-purple/20 hover:bg-monad-purple/40 border border-monad-purple/30 hover:border-monad-purple/50 transition-all"
                            aria-label="Visit Twitter"
                          >
                            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-monad-light" />
                          </a>
                        )}
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="p-4 sm:p-6 md:p-8 max-h-[calc(90vh-180px)] sm:max-h-[calc(85vh-200px)] overflow-y-auto custom-scrollbar">
                {/* Description */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mb-4 sm:mb-6"
                >
                  <h3 className="text-base sm:text-lg font-heading font-semibold text-monad-light mb-2">
                    About
                  </h3>
                  <p className="text-sm sm:text-base text-monad-light/70 leading-relaxed">
                    {project.description}
                  </p>
                  </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

