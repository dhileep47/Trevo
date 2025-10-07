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
    const totalCost = item.buyPrice * item.quantity;

    let currentPrice = item.buyPrice; // Default fallback
    let hasValidPrice = false;

    // First try to get real price
    if (prices[item.ticker]?.price) {
      currentPrice = prices[item.ticker].price;
      hasValidPrice = true;
    }

    const currentValue = currentPrice * item.quantity;
    const unrealizedPL = currentValue - totalCost;

    // Prevent division by zero or very small numbers
    const percentageChange = totalCost > 0.01
      ? (unrealizedPL / totalCost) * 100
      : 0; // If buy price is essentially 0, no meaningful percentage change

    return {
      ...item,
      currentPrice,
      currentValue,
      unrealizedPL,
      percentageChange,
      hasValidPrice, // Add this to track if we have real price data
    };
  });

  // Calculate portfolio totals, excluding items with invalid costs
  const validItems = enrichedItems.filter(item => {
    const totalCost = item.buyPrice * item.quantity;
    return totalCost > 0.01;
  });

  const totalValue = validItems.reduce(
    (sum, item) => sum + item.currentValue,
    0
  );
  const totalCost = validItems.reduce(
    (sum, item) => sum + item.buyPrice * item.quantity,
    0
  );

  // Prevent division by zero in overall portfolio calculation
  const totalGain = totalValue - totalCost;
  const percentageGain = totalCost > 0.01
    ? (totalGain / totalCost) * 100
    : 0;

  return {
    totalValue,
    totalCost,
    totalGain: isNaN(totalGain) ? 0 : totalGain,
    percentageGain: isNaN(percentageGain) ? 0 : percentageGain,
    items: enrichedItems.map(item => ({
      ...item,
      unrealizedPL: isNaN(item.unrealizedPL) ? 0 : item.unrealizedPL,
      percentageChange: isNaN(item.percentageChange) ? 0 : item.percentageChange,
    })),
  };
}
