import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

// Generate a random color based on project name (deterministic)
export const generateProjectColor = (name: string): string => {
  const colors = [
    "#6E54FF", // Monad Primary Purple
    "#FF8EE4", // Secondary Pink
    "#85E6FF", // Secondary Cyan
    "#B9E3F9", // Secondary Light Blue
    "#FFAE45", // Secondary Orange
    "#00FF94", // Green
    "#9D4EDD", // Violet
    "#FF6B9D", // Rose
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

// Get orbital position based on category (determines distance from center)
export const getOrbitalRadius = (category: string[]): number => {
  const categoryWeights: Record<string, number> = {
    DeFi: 3,
    Wallet: 2,
    "Dev Tooling": 4,
    Oracle: 4,
    RPC: 4,
    Gaming: 5,
    NFT: 5,
    Social: 5,
    AI: 6,
    Analytics: 4,
    "Cross-Chain": 3,
    Identity: 2,
    Privacy: 4,
    Payments: 3,
    RWA: 3,
    Indexer: 4,
  };

  // Get the primary category weight
  const primaryCategory = category[0] || "Other";
  const baseRadius = categoryWeights[primaryCategory] || 4;

  // Add deterministic variance based on category hash
  const categoryStr = category.join(',');
  let hash = 0;
  for (let i = 0; i < categoryStr.length; i++) {
    hash = categoryStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const variance = (Math.abs(hash) % 50) / 100; // 0 to 0.49

  return baseRadius + variance;
};

