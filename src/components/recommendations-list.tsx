import { useQuery } from "@tanstack/react-query";
import { StockCard } from "@/components/cards";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Recommendation } from "@/types";
import { TrendingUp, Building2 } from "lucide-react";

export function RecommendationsList({ onDelete }: { onDelete?: (id: string) => void } = {}) {
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations"],
    queryFn: async (): Promise<Recommendation[]> => {
      const response = await fetch("/api/recommendations");
      if (!response.ok) {
        throw new Error("Failed to fetch recommendations");
      }
      return response.json();
    },
  });

  const { data: prices } = useQuery({
    queryKey: ["recommendation-prices", recommendations?.map((r) => r.ticker)],
    queryFn: async (): Promise<Record<string, number>> => {
      if (!recommendations) return {};

      const uniqueTickers = [
        ...new Set(recommendations.map((r) => r.ticker)),
      ];
      const prices: Record<string, number> = {};

      await Promise.all(
        uniqueTickers.map(async (ticker) => {
          try {
            const response = await fetch(`/api/stock-price?symbol=${ticker}`);
            if (response.ok) {
              const priceData = await response.json();
              prices[ticker] = priceData.price;
            }
          } catch (error) {
            console.error(`Failed to fetch price for ${ticker}:`, error);
          }
        })
      );

      return prices;
    },
    enabled: !!recommendations,
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    staleTime: 2 * 60 * 1000, // Consider data stale after 2 minutes
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-lg border p-4">
              <div className="flex justify-between items-start mb-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-12" />
              </div>
              <Skeleton className="h-4 w-24 mb-4" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const stocks = recommendations?.filter(r => r.asset_type === "STOCK") || [];
  const mutualFunds = recommendations?.filter(r => r.asset_type === "MUTUAL_FUND") || [];

  const hasStocks = stocks.length > 0;
  const hasMutualFunds = mutualFunds.length > 0;

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-white/20" />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">No recommendations yet</h3>
            <p className="text-muted-foreground">
              Start tracking your investments to receive expert recommendations and grow your wealth.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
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
                    {stocks.length} recommendation{stocks.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-2 text-sm">
                <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  <span className="font-medium">Live Prices</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-1 xl:grid-cols-2">
              {stocks.map((recommendation) => (
                <StockCard
                  key={recommendation.id}
                  id={recommendation.id}
                  ticker={recommendation.ticker}
                  name={recommendation.name}
                  currentPrice={
                    prices?.[recommendation.ticker] || recommendation.recommended_price
                  }
                  previousPrice={recommendation.recommended_price}
                  lastUpdated={new Date(recommendation.recommended_at)}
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
                    {mutualFunds.length} recommendation{mutualFunds.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-2 text-sm">
                <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  <span className="font-medium">Expert Picks</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-1 xl:grid-cols-2">
              {mutualFunds.map((recommendation) => (
                <StockCard
                  key={recommendation.id}
                  id={recommendation.id}
                  ticker={recommendation.ticker}
                  name={recommendation.name}
                  currentPrice={
                    prices?.[recommendation.ticker] || recommendation.recommended_price
                  }
                  previousPrice={recommendation.recommended_price}
                  lastUpdated={new Date(recommendation.recommended_at)}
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
                      {stocks.length} recommendation{stocks.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-4">
                  <div className="grid gap-4">
                    {stocks.map((recommendation) => (
                      <StockCard
                        key={recommendation.id}
                        id={recommendation.id}
                        ticker={recommendation.ticker}
                        name={recommendation.name}
                        currentPrice={
                          prices?.[recommendation.ticker] || recommendation.recommended_price
                        }
                        previousPrice={recommendation.recommended_price}
                        lastUpdated={new Date(recommendation.recommended_at)}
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
                      {mutualFunds.length} recommendation{mutualFunds.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-4">
                  <div className="grid gap-4">
                    {mutualFunds.map((recommendation) => (
                      <StockCard
                        key={recommendation.id}
                        id={recommendation.id}
                        ticker={recommendation.ticker}
                        name={recommendation.name}
                        currentPrice={
                          prices?.[recommendation.ticker] || recommendation.recommended_price
                        }
                        previousPrice={recommendation.recommended_price}
                        lastUpdated={new Date(recommendation.recommended_at)}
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
  );
}
