import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { isAdmin } from "@/lib/auth";
import { calculatePortfolioStats } from "@/lib/portfolio";
import { getStockPrice } from "@/lib/stock-price";
import { StockPrice } from "@/types";

export async function GET() {
  const { userId } = await auth();
  if (!userId || !(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch all users
  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("id, email")
    .neq("role", "ADMIN");

  if (usersError) {
    return NextResponse.json({ error: usersError.message }, { status: 500 });
  }

  // Helper function to fetch prices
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

  // Fetch and calculate portfolio stats for each user
  const portfolios = await Promise.all(
    users.map(async (user) => {
      const { data: items, error: portfolioError } = await supabase
        .from("portfolio_items")
        .select("*")
        .eq("user_id", user.id);

      if (portfolioError) {
        console.error(
          `Failed to fetch portfolio for user ${user.id}:`,
          portfolioError
        );
        return null;
      }

      if (!items || items.length === 0) {
        return {
          userId: user.id,
          userEmail: user.email,
          items: [],
        };
      }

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

      const stats = await calculatePortfolioStats(items, getPrices);

      return {
        userId: user.id,
        userEmail: user.email,
        items: stats.items.map(item => {
          const originalItem = itemsWithSuggestions.find(i => i.id === item.id);
          return {
            ...item,
            suggestions: originalItem?.suggestions || [],
          };
        }),
      };
    })
  );

  return NextResponse.json(portfolios.filter(Boolean));
}
