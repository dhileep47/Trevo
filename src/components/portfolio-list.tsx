"use client";

import { useQuery } from "@tanstack/react-query";
import { PortfolioItemCard } from "@/components/cards";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TrendingUp, Building2 } from "lucide-react";

export function PortfolioList({
  onDelete,
}: { onDelete?: (id: string) => void } = {}) {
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

  const stocks = stats?.items?.filter((item: any) => item.asset_type === "STOCK") || [];
  const mutualFunds = stats?.items?.filter((item: any) => item.asset_type === "MUTUAL_FUND") || [];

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
      {/* Portfolio Summary */}
      <div className="hidden lg:grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Value
          </div>
          <div className="text-2xl font-bold">
            ₹{stats?.totalValue?.toFixed(2) || "0.00"}
          </div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Cost
          </div>
          <div className="text-2xl font-bold">
            ₹{stats?.totalCost?.toFixed(2) || "0.00"}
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
            ₹{stats?.totalGain?.toFixed(2) || "0.00"}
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
                Start tracking your investments here. Add your first portfolio
                item to begin.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop: Side-by-side grid layout */}
          <div className="hidden lg:grid lg:grid-cols-2 lg:gap-12">
            {/* Stocks Section */}
            {hasStocks && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">Stocks</h3>
                      <p className="text-sm text-muted-foreground">
                        {stocks.length} investment{stocks.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center space-x-2 text-sm">
                    <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                      <span className="font-medium">Portfolio</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 grid-cols-1 xl:grid-cols-2">
                  {stocks.map((item: any) => (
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
              </div>
            )}

            {/* Mutual Funds Section */}
            {hasMutualFunds && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">Mutual Funds</h3>
                      <p className="text-sm text-muted-foreground">
                        {mutualFunds.length} investment{mutualFunds.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center space-x-2 text-sm">
                    <div className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
                      <span className="font-medium">Investments</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 grid-cols-1 xl:grid-cols-2">
                  {mutualFunds.map((item: any) => (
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
              </div>
            )}

            {/* Handle case where only one section exists */}
            {hasStocks && !hasMutualFunds && (
              <div>
                {/* Placeholder for empty column */}
              </div>
            )}
            {!hasStocks && hasMutualFunds && (
              <div>
                {/* Placeholder for empty column */}
              </div>
            )}
          </div>

          {/* Mobile/Table: Accordion layout */}
          <div className="lg:hidden space-y-4">
            <Accordion type="single" collapsible className="w-full">
              {/* Stocks Accordion */}
              {hasStocks && (
                <AccordionItem value="stocks">
                  <AccordionTrigger className="text-left hover:no-underline">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <TrendingUp className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Stocks</h3>
                        <p className="text-sm text-muted-foreground">
                          {stocks.length} investment{stocks.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-4">
                      <div className="grid gap-4">
                        {stocks.map((item: any) => (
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
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Mutual Funds Accordion */}
              {hasMutualFunds && (
                <AccordionItem value="mutual-funds">
                  <AccordionTrigger className="text-left hover:no-underline">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Mutual Funds</h3>
                        <p className="text-sm text-muted-foreground">
                          {mutualFunds.length} investment{mutualFunds.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-4">
                      <div className="grid gap-4">
                        {mutualFunds.map((item: any) => (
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
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </div>
        </>
      )}
    </div>
  );
}
