import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { StockCard } from "@/components/cards";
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
    return <div>Loading recommendations...</div>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {recommendations?.map((recommendation: any) => (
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
  );
}
