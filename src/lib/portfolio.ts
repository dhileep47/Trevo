import { PortfolioItem, StockPrice } from "@/types";

export interface PortfolioStats {
  totalValue: number;
  totalCost: number;
  totalGain: number;
  percentageGain: number;
  items: (PortfolioItem & {
    currentValue: number;
    unrealizedPL: number;
    percentageChange: number;
  })[];
}

export async function calculatePortfolioStats(
  items: PortfolioItem[],
  getPrices: (symbols: string[]) => Promise<Record<string, StockPrice>>
): Promise<PortfolioStats> {
  // Get unique symbols
  const symbols = [...new Set(items.map((item) => item.ticker))];

  // Fetch current prices
  const prices = await getPrices(symbols);

  // Calculate stats for each item
  const enrichedItems = items.map((item) => {
    const currentPrice = prices[item.ticker]?.price || item.buyPrice;
    const currentValue = currentPrice * item.quantity;
    const totalCost = item.buyPrice * item.quantity;
    const unrealizedPL = currentValue - totalCost;
    const percentageChange = (unrealizedPL / totalCost) * 100;

    return {
      ...item,
      currentPrice,
      currentValue,
      unrealizedPL,
      percentageChange,
    };
  });

  // Calculate portfolio totals
  const totalValue = enrichedItems.reduce(
    (sum, item) => sum + item.currentValue,
    0
  );
  const totalCost = enrichedItems.reduce(
    (sum, item) => sum + item.buyPrice * item.quantity,
    0
  );
  const totalGain = totalValue - totalCost;
  const percentageGain = (totalGain / totalCost) * 100;

  return {
    totalValue,
    totalCost,
    totalGain,
    percentageGain,
    items: enrichedItems,
  };
}
