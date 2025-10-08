"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { MarketIndex } from "@/types";
import { TrendingUp, TrendingDown, BarChart3, DollarSign, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import gsap from "gsap";

// Custom hook for animated counting with GSAP (local version)
function useAnimatedCounter(endValue: number, duration: number = 0.8) {
  const [displayValue, setDisplayValue] = useState(endValue);
  const animationRef = useRef<GSAPTween | null>(null);

  useEffect(() => {
    // Kill previous animation if it exists
    if (animationRef.current) {
      animationRef.current.kill();
    }

    // Create new animation
    const startValue = displayValue;
    const obj = { value: startValue };

    animationRef.current = gsap.to(obj, {
      value: endValue,
      duration: duration,
      ease: "power2.out",
      onUpdate: () => {
        setDisplayValue(Math.round(obj.value * 100) / 100);
      },
      onComplete: () => {
        setDisplayValue(endValue);
      }
    });

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [endValue, duration]);

  return displayValue;
}

interface MarketTickerProps {
  className?: string;
}

export function MarketTicker({ className }: MarketTickerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);

  const { data: indices, isLoading } = useQuery({
    queryKey: ["market-indices"],
    queryFn: async () => {
      const response = await fetch("/api/market-indices");
      if (!response.ok) throw new Error("Failed to fetch market indices");
      return response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds for live updates
  });

  // Create scrolling animation
  useEffect(() => {
    if (!isHovered && indices?.length > 0) {
      const interval = setInterval(() => {
        setScrollPosition((prev) => (prev + 1) % (indices.length * 200));
      }, 50);
      return () => clearInterval(interval);
    }
  }, [indices, isHovered]);

  // Calculate market data (safe to do even if indices is null)
  const totalMarketValue = indices?.reduce((sum: number, index: MarketIndex) => sum + index.price, 0) ?? 0;
  const avgChangePercent = indices ? indices.reduce((sum: number, index: MarketIndex) => sum + index.changePercent, 0) / indices.length : 0;

  // Animated counters for market data - called before any early returns
  const animatedTotalValue = useAnimatedCounter(totalMarketValue, 0.8);
  const animatedChangePercent = useAnimatedCounter(avgChangePercent, 0.8);

  if (!indices) return null;

  const marketStatus = avgChangePercent >= 0 ? 'Bullish' : 'Bearish';

  // Show loading state while data is fetching
  if (isLoading) {
    return (
      <div className={cn("sticky top-0 z-50 bg-card border-b p-3", className)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-white">
              <BarChart3 className="h-4 w-4" />
              Market Overview
            </div>
            <div className="text-xs text-muted-foreground">
              Last updated: Loading...
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="animate-pulse h-6 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            <div className="animate-pulse h-6 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
          </div>
        </div>

        <div className="flex items-center space-x-8 py-3 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse flex items-center space-x-3 whitespace-nowrap">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "sticky top-0 z-50 bg-card border-b transition-all duration-200",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Enhanced Header with Market Summary */}
      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
              <BarChart3 className="h-4 w-4" />
              Market Overview
            </div>
            <div className="flex items-center gap-2">
              <Activity className={cn(
                "h-3 w-3",
                marketStatus === 'Bullish' ? 'text-green-500' : 'text-red-500'
              )} />
              <span className={cn(
                "text-xs font-medium px-2 py-0.5 rounded-full",
                marketStatus === 'Bullish'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
              )}>
                {marketStatus}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="h-3 w-3 text-muted-foreground" />
              <span className="font-medium text-gray-900 dark:text-white">
                {animatedTotalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Scrolling Market Data */}
      <div className="px-4 py-3 overflow-hidden">
        <div
          className="flex items-center space-x-8 transition-transform duration-300 ease-linear"
          style={{
            transform: `translateX(-${scrollPosition}px)`,
            width: '200%',
          }}
        >
          {[...indices, ...indices].map((index: MarketIndex, i) => (
            <div key={`${index.symbol}-${i}`} className="flex items-center space-x-4 whitespace-nowrap">
              <div className="flex items-center space-x-3">
                {/* Index Name & Symbol */}
                <div className="text-right min-w-[100px]">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">
                    {index.symbol.replace('.NS', '')}
                  </div>
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {index.price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </div>
                </div>

                {/* Change Indicators */}
                <div className={cn(
                  "flex flex-col items-center p-2 rounded-lg min-w-[80px]",
                  index.change >= 0
                    ? "bg-green-50 dark:bg-green-900/20"
                    : "bg-red-50 dark:bg-red-900/20"
                )}>
                  <div className={cn(
                    "flex items-center space-x-1 text-xs font-medium",
                    index.change >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {index.change >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span className="font-mono">
                      {index.change >= 0 ? '+' : ''}{index.change.toFixed(2)}
                    </span>
                  </div>
                  <div className={cn(
                    "text-xs font-medium",
                    index.change >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {index.changePercent >= 0 ? '+' : ''}{index.changePercent.toFixed(2)}%
                  </div>
                </div>

                {/* Volume/Data (if available) */}
                <div className="text-right min-w-[60px] opacity-75">
                  <div className="text-xs text-muted-foreground uppercase">
                    HIGH
                  </div>
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {/* You can add high/low data here if available from API */}
                    --
                  </div>
                </div>

                {/* Divider */}
                {i < indices.length - 1 && (
                  <div className="w-px h-8 bg-gray-300 dark:bg-gray-600"></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
