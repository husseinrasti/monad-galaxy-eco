"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, Loader2, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Task {
  id: string;
  label: string;
  url: string;
}

interface TaskPathProps {
  tasks: Task[];
  completedTasks: string[];
  onTaskClick: (taskId: string, url: string) => void;
  completingTaskId: string | null;
  isSignedIn: boolean;
}

export const TaskPath = ({
  tasks,
  completedTasks,
  onTaskClick,
  completingTaskId,
  isSignedIn,
}: TaskPathProps) => {
  const allCompleted = tasks.length > 0 && completedTasks.length === tasks.length;

  return (
    <div className="relative">
      {/* Curved SVG Path */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
      >
        <defs>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#836EF9" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#836EF9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#836EF9" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        
        {tasks.length > 1 && (
          <path
            d={generateCurvedPath(tasks.length)}
            stroke="url(#pathGradient)"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
          />
        )}
      </svg>

      {/* Task Nodes */}
      <div className="relative flex flex-wrap gap-8 py-8">
        {tasks.map((task, index) => {
          const isCompleted = completedTasks.includes(task.id);
          const isCompletingThis = completingTaskId === task.id;
          const isLastTask = index === tasks.length - 1;

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
              style={{
                zIndex: 10,
              }}
            >
              <Card
                className={`
                  cursor-pointer transition-all duration-300 hover:scale-105
                  border-2 min-w-[280px] max-w-[280px]
                  ${
                    isCompleted
                      ? "border-green-500/50 bg-green-500/10"
                      : "border-monad-purple/30 hover:border-monad-purple/60"
                  }
                `}
                onClick={() => onTaskClick(task.id, task.url)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Status Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {isCompletingThis ? (
                        <Loader2 className="h-5 w-5 text-monad-purple animate-spin" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : isLastTask ? (
                        <Star className="h-5 w-5 text-yellow-500" />
                      ) : (
                        <Circle className="h-5 w-5 text-monad-purple/50" />
                      )}
                    </div>

                    {/* Task Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-monad-purple">
                          TASK {index + 1}
                        </span>
                        {isLastTask && (
                          <span className="text-xs font-semibold text-yellow-500">
                            ★ FINAL
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-monad-light leading-snug">
                        {task.label}
                      </p>
                      {isCompleted && isSignedIn && (
                        <p className="text-xs text-green-500 mt-2">
                          ✓ Completed
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {/* Badge Reward at the end */}
        {allCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: tasks.length * 0.1 + 0.2 }}
            className="relative"
            style={{ zIndex: 10 }}
          >
            <Card className="border-2 border-yellow-500/50 bg-yellow-500/10 min-w-[280px] max-w-[280px]">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <Star className="h-8 w-8 text-yellow-500 fill-yellow-500" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-yellow-500 mb-1">
                      BADGE UNLOCKED!
                    </p>
                    <p className="text-sm font-medium text-monad-light">
                      All tasks completed
                    </p>
                    <p className="text-xs text-monad-light/60 mt-1">
                      +50 Bonus XP
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// Helper function to generate curved SVG path
const generateCurvedPath = (taskCount: number): string => {
  const nodeWidth = 280 + 32; // card width + gap
  const startY = 60;

  let path = `M 140 ${startY}`;

  for (let i = 1; i < taskCount; i++) {
    const x1 = i * nodeWidth - nodeWidth / 2;
    const y1 = startY + Math.sin(i * 0.5) * 20;
    const x2 = i * nodeWidth + nodeWidth / 2;
    const y2 = startY + Math.sin((i + 1) * 0.5) * 20;

    path += ` Q ${x1} ${y1 - 30}, ${x2} ${y2}`;
  }

  return path;
};

