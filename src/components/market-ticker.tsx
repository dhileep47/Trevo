"use client";

import { useQuery } from "@tanstack/react-query";
import { MarketIndex } from "@/types";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface MarketTickerProps {
  className?: string;
}

export function MarketTicker({ className }: MarketTickerProps) {
  const { data: indices, isLoading } = useQuery({
    queryKey: ["market-indices"],
    queryFn: async () => {
      const response = await fetch("/api/market-indices");
      if (!response.ok) throw new Error("Failed to fetch market indices");
      return response.json();
    },
    refetchInterval: 60000, // Refetch every minute
  });

  if (isLoading) {
    return (
      <div className={cn("flex items-center space-x-8 py-2", className)}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-1"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!indices) return null;

  return (
    <div className={cn("flex items-center space-x-8 py-2 overflow-hidden", className)}>
      {indices.map((index: MarketIndex) => (
        <div key={index.symbol} className="flex items-center space-x-2 whitespace-nowrap">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {index.symbol}
          </span>
          <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
            {index.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </span>
          <div className={cn(
            "flex items-center space-x-1 text-xs font-medium",
            index.change >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
          )}>
            {index.change >= 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>
              {index.change >= 0 ? "+" : ""}
              {index.change.toFixed(2)} ({index.changePercent.toFixed(2)}%)
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
