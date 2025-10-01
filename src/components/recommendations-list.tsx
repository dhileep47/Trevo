import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { StockCard } from "@/components/cards";
import { Skeleton } from "@/components/ui/skeleton";
import { getStockPrice } from "@/lib/stock-price";

export function RecommendationsList() {
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations"],
    queryFn: async () => {
      const response = await fetch("/api/recommendations");
      if (!response.ok) {
        throw new Error("Failed to fetch recommendations");
      }
      return response.json();
    },
  });

  const { data: prices } = useQuery({
    queryKey: ["prices", recommendations?.map((r: any) => r.ticker)],
    queryFn: async () => {
      if (!recommendations) return {};

      const uniqueTickers = [
        ...new Set(recommendations.map((r: any) => r.ticker)),
      ];
      const prices: Record<string, number> = {};

      await Promise.all(
        uniqueTickers.map(async (ticker) => {
          try {
            const response = await fetch(`/api/stock-price?symbol=${ticker}`);
            if (response.ok) {
              const data = await response.json();
              prices[ticker as string] = data.price;
            }
          } catch (error) {
            console.error(`Failed to fetch price for ${ticker}:`, error);
          }
        })
      );

      return prices;
    },
    enabled: !!recommendations,
  });

  if (isLoading) {
    return (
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
    );
  }

  return (
    <div>
      {recommendations || recommendations.length === 0 ? (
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
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((recommendation: any) => (
            <StockCard
              key={recommendation.id}
              ticker={recommendation.ticker}
              name={recommendation.name}
              currentPrice={
                prices?.[recommendation.ticker] || recommendation.recommended_price
              }
              previousPrice={recommendation.recommended_price}
              lastUpdated={new Date(recommendation.recommended_at)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
