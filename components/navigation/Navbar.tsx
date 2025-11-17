"use client";

import Link from "next/link";
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export const Navbar = () => {
  const { isSignedIn, user } = useUser();

  const stats = useQuery(
    api.userProgress.getTotalStats,
    isSignedIn && user ? { userId: user.id } : "skip"
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-monad-purple/20 bg-monad-black/80 backdrop-blur-md">
      <div className="container mx-auto px-3 sm:px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-base sm:text-xl font-heading font-bold text-monad-purple hover:text-monad-purple/80 transition-colors truncate"
        >
          Monad Galaxy
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
          {isSignedIn && stats && (
            <div className="hidden sm:flex items-center gap-2 md:gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-1 md:gap-2">
                <span className="text-monad-light/60">XP:</span>
                <span className="font-semibold text-monad-purple">
                  {stats.totalXP}
                </span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <span className="text-monad-light/60">Badges:</span>
                <span className="font-semibold text-monad-purple">
                  {stats.totalBadges}
                </span>
              </div>
            </div>
          )}

          {isSignedIn ? (
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 sm:w-10 sm:h-10",
                },
              }}
            />
          ) : (
            <SignInButton mode="modal">
              <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                Sign In
              </Button>
            </SignInButton>
          )}
        </div>
      </div>
    </nav>
  );
};

