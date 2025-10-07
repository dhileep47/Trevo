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

  // Fetch portfolio items
  const { data: items, error } = await supabase
    .from("portfolio_items")
    .select("*")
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

  // Attach suggestions to items
  const itemsWithSuggestions = items.map(item => ({
    ...item,
    suggestions: suggestionsByItem[item.id] || [],
  }));

  // Helper function to fetch prices for multiple symbols
  const getPrices = async (symbols: string[]) => {
    const prices: Record<string, StockPrice> = {};
    await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const price = await getStockPrice(symbol);
          prices[symbol] = price;
        } catch (error) {
          console.error(`Failed to fetch price for ${symbol}:`, error);
        }
      })
    );
    return prices;
  };

  // Calculate portfolio statistics
  const stats = await calculatePortfolioStats(items, getPrices);

  // Return stats with suggestions attached to items
  return NextResponse.json({
    ...stats,
    items: stats.items.map(item => {
      const originalItem = itemsWithSuggestions.find(i => i.id === item.id);
      return {
        ...item,
        suggestions: originalItem?.suggestions || [],
      };
    }),
  });
}
