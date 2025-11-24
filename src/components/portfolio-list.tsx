"use client";

import { useQuery } from "@tanstack/react-query";
import { PortfolioItemCard } from "@/components/cards";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TrendingUp, Building2 } from "lucide-react";

export function PortfolioList({
  onDelete,
  assetTypeFilter,
}: { onDelete?: (id: string) => void; assetTypeFilter?: string } = {}) {
  const { data: portfolio, isLoading } = useQuery({
    queryKey: ["portfolio"],
    queryFn: async () => {
      const response = await fetch("/api/portfolio");
      if (!response.ok) {
        throw new Error("Failed to fetch portfolio");
      }
      return response.json();
    },
  });

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ["portfolioStats", portfolio],
    queryFn: async () => {
      const response = await fetch("/api/portfolio/stats");
      if (!response.ok) {
        throw new Error("Failed to fetch portfolio stats");
      }
      return response.json();
    },
    enabled: !!portfolio,
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    staleTime: 2 * 60 * 1000, // Consider data stale after 2 minutes
  });

  // Add manual refresh function
  const refreshPrices = () => {
    refetchStats();
  };

  let filteredItems = stats?.items || [];

  // Filter by asset type if specified
  if (assetTypeFilter) {
    filteredItems = filteredItems.filter((item: any) => item.asset_type === assetTypeFilter);
  }

  const stocks = filteredItems.filter((item: any) => item.asset_type === "STOCK") || [];
  const mutualFunds = filteredItems.filter((item: any) => item.asset_type === "MUTUAL_FUND") || [];

  const hasStocks = stocks.length > 0;
  const hasMutualFunds = mutualFunds.length > 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {/* Portfolio Summary Skeletons */}
        <div className="hidden lg:grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border p-4">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
        {/* Portfolio Items Skeletons */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-lg border p-4">
              <Skeleton className="h-6 w-16 mb-2" />
              <Skeleton className="h-4 w-32 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Portfolio Items */}
      {assetTypeFilter && filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center mb-4">
            {assetTypeFilter === "STOCK" ? (
              <TrendingUp className="w-8 h-8 text-white" />
            ) : (
              <Building2 className="w-8 h-8 text-white" />
            )}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No {assetTypeFilter === 'STOCK' ? 'Stock' : 'Mutual Fund'} Investments
          </h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm">
            {assetTypeFilter === 'STOCK'
              ? 'Stock investments will appear here when added to your portfolio.'
              : 'Mutual fund investments will appear here when added to your portfolio.'
            }
          </p>
        </div>
      ) : !assetTypeFilter && stats?.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center mt-8">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-white/20" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No investments yet</h3>
              <p className="text-muted-foreground">
                Start tracking your investments here. Add your first portfolio
                item to begin.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Cards Grid - Full width, no sections or accordions */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(assetTypeFilter ? filteredItems : [...stocks, ...mutualFunds]).map((item: any) => (
              <PortfolioItemCard
                key={item.id}
                id={item.id}
                ticker={item.ticker}
                name={item.name || item.ticker}
                quantity={item.quantity}
                buyPrice={item.buyPrice}
                currentPrice={item.currentPrice}
                buyDate={new Date(item.buyDate)}
                suggestions={item.suggestions}
                onDelete={onDelete}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
