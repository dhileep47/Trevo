"use client";

import { useQuery } from "@tanstack/react-query";
import { useIsAdmin } from "@/hooks/use-role";
import { PortfolioItemCard } from "@/components/cards";
import { Skeleton } from "@/components/ui/skeleton";
import { calculatePortfolioStats } from "@/lib/portfolio";

export function PortfolioList({ onDelete }: { onDelete?: (id: string) => void } = {}) {
  const { isAdmin } = useIsAdmin();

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

  const { data: stats } = useQuery({
    queryKey: ["portfolioStats", portfolio],
    queryFn: async () => {
      const response = await fetch("/api/portfolio/stats");
      if (!response.ok) {
        throw new Error("Failed to fetch portfolio stats");
      }
      return response.json();
    },
    enabled: !!portfolio,
  });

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
      {/* Portfolio Summary */}
      <div className="hidden lg:grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Value
          </div>
          <div className="text-2xl font-bold">
            ${stats?.totalValue?.toFixed(2) || "0.00"}
          </div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Cost
          </div>
          <div className="text-2xl font-bold">
            ${stats?.totalCost?.toFixed(2) || "0.00"}
          </div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Gain/Loss
          </div>
          <div
            className={`text-2xl font-bold ${
              (stats?.totalGain || 0) >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            ${stats?.totalGain?.toFixed(2) || "0.00"}
            <span className="text-sm ml-1">
              ({stats?.percentageGain?.toFixed(2) || "0"}%)
            </span>
          </div>
        </div>
      </div>

      {/* Portfolio Items */}
      {stats?.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center mt-8">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-white/20" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No investments yet</h3>
              <p className="text-muted-foreground">
                Start tracking your investments here. Add your first portfolio item to begin.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden lg:grid gap-4 lg:grid-cols-2">
          {stats?.items.map((item: any) => (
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
      )}
    </div>
  );
}
