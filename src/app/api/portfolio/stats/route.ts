import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getStockPrice } from "@/lib/stock-price";
import { calculatePortfolioStats } from "@/lib/portfolio";
import { StockPrice } from "@/types";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log(`Fetching portfolio stats for user: ${userId}`);

  // Fetch portfolio items with proper column mapping
  const { data: items, error } = await supabase
    .from("portfolio_items")
    .select(`
      id,
      user_id,
      ticker,
      name,
      asset_type,
      buy_date,
      buy_price,
      quantity,
      notes,
      created_at
    `)
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching portfolio items:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!items || items.length === 0) {
    console.log("No portfolio items found");
    return NextResponse.json({
      totalValue: 0,
      totalCost: 0,
      totalGain: 0,
      percentageGain: 0,
      items: [],
    });
  }

  console.log(`Found ${items.length} portfolio items`);

  // Map database snake_case to TypeScript camelCase
  const mappedItems = items.map(item => ({
    id: item.id,
    userId: item.user_id,
    ticker: item.ticker,
    name: item.name,
    assetType: item.asset_type,
    buyDate: item.buy_date,
    buyPrice: Number(item.buy_price),
    quantity: Number(item.quantity),
    notes: item.notes,
    createdAt: item.created_at,
    asset_type: item.asset_type, // Keep both for UI compatibility
  }));

  // Fetch suggestions for these portfolio items
  const itemIds = items.map(item => item.id);
  const { data: suggestions } = await supabase
    .from("suggestions")
    .select("*")
    .in("portfolio_item_id", itemIds);

  // Group suggestions by portfolio_item_id
  const suggestionsByItem: Record<string, any[]> = {};
  suggestions?.forEach(suggestion => {
    if (!suggestionsByItem[suggestion.portfolio_item_id]) {
      suggestionsByItem[suggestion.portfolio_item_id] = [];
    }
    suggestionsByItem[suggestion.portfolio_item_id].push({
      suggestion: suggestion.suggestion,
      message: suggestion.message,
      createdAt: suggestion.created_at,
    });
  });

  // Sort suggestions by createdAt descending (latest first)
  Object.values(suggestionsByItem).forEach(suggestionList => {
    suggestionList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  // Attach suggestions to mapped items
  const mappedItemsWithSuggestions = mappedItems.map(item => ({
    ...item,
    suggestions: suggestionsByItem[item.id] || [],
  }));

  // Helper function to fetch prices for multiple symbols with better error handling
  const getPrices = async (symbols: string[]): Promise<Record<string, StockPrice>> => {
    const prices: Record<string, StockPrice> = {};

    // Fetch prices individually to avoid one failure affecting others
    for (const symbol of symbols) {
      try {
        const price = await getStockPrice(symbol);
        prices[symbol] = price;
        console.log(`Successfully fetched price for ${symbol}: ${price.price}`);
      } catch (error) {
        console.error(`Failed to fetch price for ${symbol}:`, error);
        // Create a fallback price entry indicating failure
        prices[symbol] = {
          symbol: symbol,
          price: 0, // Will trigger fallback to buyPrice in calculatePortfolioStats
          currency: 'INR',
          lastUpdated: new Date().toISOString(),
          marketState: 'FAILED'
        };
      }
    }

    return prices;
  };

  // Calculate portfolio statistics
  console.log(`Calculating stats for ${mappedItems.length} items`);
  const stats = await calculatePortfolioStats(mappedItems, getPrices);

  console.log(`Calculated stats:`, JSON.stringify(stats, null, 2));

  // Return stats with suggestions attached to items
  return NextResponse.json({
    ...stats,
    items: stats.items.map(item => {
      const originalItem = mappedItemsWithSuggestions.find(i => i.id === item.id);
      return {
        ...item,
        suggestions: originalItem?.suggestions || [],
      };
    }),
  });
}
