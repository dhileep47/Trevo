"use client";

import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import { MarketTicker } from "@/components/market-ticker";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function Navbar() {
  const [showTicker, setShowTicker] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50); // Show ticker after scrolling 50px
      setShowTicker(scrollY > 50);
    };

    // Check initial scroll position
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className={cn(
      "fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-sm transition-all duration-300",
      isScrolled
        ? "bg-gray-50/95 dark:bg-gray-900/95"
        : "bg-gray-50/50 dark:bg-gray-900/50"
    )}>
      {/* Market Ticker Bar - Only show after scrolling */}
      <div className={cn(
        "border-b bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm transition-all duration-500 ease-in-out",
        showTicker ? "opacity-100 max-h-16 py-2" : "opacity-0 max-h-0 py-0 overflow-hidden"
      )}>
        <div className="px-4">
          <MarketTicker />
        </div>
      </div>

      {/* Main Navbar */}
      <div className="flex h-16 items-center px-4">
        <Link href="/dashboard" className="text-xl font-bold">
          Investment Portfolio
        </Link>
        <div className="ml-auto flex items-center space-x-4">
          <ModeToggle />
          <UserButton
            afterSignOutUrl="/sign-in"
            appearance={{
              elements: {
                avatarBox: "h-[32px] w-[32px]",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
