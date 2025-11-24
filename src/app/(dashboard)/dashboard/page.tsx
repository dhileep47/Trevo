"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useIsAdmin } from "@/hooks/use-role";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecommendationForm } from "@/components/forms/recommendation-form";
import { StockCard, MutualFundCard } from "@/components/cards";
import { MarketTicker } from "@/components/market-ticker";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle } from "@/components/reactbits/Card";
import { TrendingUp, Building2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// RecommendationsGrid component for full-screen display
function RecommendationsGrid({ assetType, onDelete }: { assetType: string; onDelete?: (id: string) => void }) {
  const { data: prices } = useQuery({
    queryKey: ["recommendation-prices", assetType],
    queryFn: async (): Promise<Record<string, number>> => {
      const response = await fetch("/api/recommendations");
      if (!response.ok) throw new Error("Failed to fetch recommendations");

      const recommendations = await response.json();
      const filteredRecommendations = recommendations?.filter((r: any) => r.asset_type === assetType) || [];
      const uniqueTickers = [...new Set(filteredRecommendations.map((r: any) => r.ticker))];

      const prices: Record<string, number> = {};
      await Promise.all(
        uniqueTickers.map(async (ticker) => {
            try {
              const priceResponse = await fetch(`/api/stock-price?symbol=${ticker as string}`);
              if (priceResponse.ok) {
                const priceData = await priceResponse.json();
                prices[ticker as string] = priceData.price;
              }
            } catch (error) {
              console.error(`Failed to fetch price for ${ticker as string}:`, error);
            }
        })
      );
      return prices;
    },
    refetchInterval: 5 * 60 * 1000,
    staleTime: 2 * 60 * 1000,
  });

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

  const filteredRecommendations = recommendations?.filter((r: any) => r.asset_type === assetType) || [];

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="bg-white dark:bg-gray-950">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded w-20 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="h-6 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (filteredRecommendations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center mb-4">
          <TrendingUp className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No {assetType === 'STOCK' ? 'Stock' : 'Mutual Fund'} Recommendations
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm">
          {assetType === 'STOCK'
            ? 'Stock recommendations will appear here when added by administrators.'
            : 'Mutual fund recommendations will appear here when added by administrators.'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {filteredRecommendations.map((recommendation: any) => {
        if (recommendation.asset_type === 'STOCK') {
          return (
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
          );
        } else if (recommendation.asset_type === 'MUTUAL_FUND') {
          return (
            <MutualFundCard
              key={recommendation.id}
              id={recommendation.id}
              ticker={recommendation.ticker}
              name={recommendation.name}
              nav={recommendation.recommended_price}
              lastUpdated={new Date(recommendation.recommended_at)}
              onDelete={onDelete}
            />
          );
        }
        return null;
      })}
    </div>
  );
}

export default function DashboardPage() {
  const { isAdmin } = useIsAdmin();
  const queryClient = useQueryClient();
  const [isRecModalOpen, setIsRecModalOpen] = useState(false);

  const deleteRecommendation = async (id: string) => {
    try {
      const response = await fetch(`/api/recommendations?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete recommendation");
      }

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    } catch (error) {
      console.error("Error deleting recommendation:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Error deleting recommendation: ${errorMessage}`);
    }
  };

  const { data: portfolioStats } = useQuery({
    queryKey: ["portfolioStats"],
    queryFn: async () => {
      const response = await fetch("/api/portfolio/stats");
      if (!response.ok) throw new Error("Failed to fetch portfolio stats");
      return response.json();
    },
  });

  const addRecommendation = async (data: any) => {
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add recommendation");
      }

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["portfolioStats"] });
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      setIsRecModalOpen(false);
    } catch (error) {
      console.error("Error adding recommendation:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Error: ${errorMessage}`);
      throw error;
    }
  };

  return (
    <div className="md:space-y-4">
      {/* Market Indices Ticker - Desktop only */}
      <Card className="hidden md:block p-4">
        <div className="w-full overflow-hidden">
          <MarketTicker />
        </div>
      </Card>

      {/* SaaS-Style Header */}
      <div className="relative"></div>
      {/* <div className="hidden lg:grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Portfolio Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{portfolioStats?.totalValue?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {portfolioStats?.percentageGain > 0 ? "+" : ""}
              {portfolioStats?.percentageGain?.toFixed(2) || "0"}% total return
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Gain/Loss
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{portfolioStats?.totalGain?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">Since inception</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Investments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {portfolioStats?.items?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              stocks and mutual funds
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              New Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">in the last 30 days</p>
          </CardContent>
        </Card>
      </div> */}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold tracking-tight">Recommendations</h3>
          {/* hide this on mobile */}
          <div className="hidden md:block">
            {isAdmin && (
              <Dialog open={isRecModalOpen} onOpenChange={setIsRecModalOpen}>
                <DialogTrigger asChild>
                   <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Recommendation</DialogTitle>
                  </DialogHeader>
                  <RecommendationForm onSubmit={addRecommendation} />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Tabs for Stocks and Mutual Funds */}
        <Tabs defaultValue="stocks" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white dark:bg-gray-950 border">
            <TabsTrigger
              value="stocks"
              className="flex items-center gap-2 relative data-[state=active]:border-2 data-[state=active]:border-blue-400 data-[state=active]:shadow-[0_0_15px_rgba(59,130,246,0.5)] data-[state=active]:bg-blue-50 data-[state=active]:dark:bg-blue-950/20 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 rounded-md bg-gradient-to-r from-blue-400/30 to-blue-500/30 opacity-0 data-[state=active]:opacity-100 transition-opacity duration-300"></div>
              <TrendingUp className="h-4 w-4 data-[state=active]:text-blue-600 text-slate-600 dark:text-slate-400 relative z-10" />
              <span className="hidden sm:inline font-medium relative z-10">Stocks</span>
              <span className="sm:hidden font-medium relative z-10">Stocks</span>
            </TabsTrigger>
            <TabsTrigger
              value="mutual-funds"
              className="flex items-center gap-2 relative data-[state=active]:border-2 data-[state=active]:border-green-400 data-[state=active]:shadow-[0_0_15px_rgba(34,197,94,0.5)] data-[state=active]:bg-green-50 data-[state=active]:dark:bg-green-950/20 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 rounded-md bg-gradient-to-r from-green-400/30 to-green-500/30 opacity-0 data-[state=active]:opacity-100 transition-opacity duration-300"></div>
              <Building2 className="h-4 w-4 data-[state=active]:text-green-600 text-slate-600 dark:text-slate-400 relative z-10" />
              <span className="hidden sm:inline font-medium relative z-10">Mutual Funds</span>
              <span className="sm:hidden font-medium relative z-10">Funds</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="stocks" className="space-y-4">
              <RecommendationsGrid
                assetType="STOCK"
                onDelete={isAdmin ? deleteRecommendation : undefined} />
            </TabsContent>

            <TabsContent value="mutual-funds" className="space-y-4">
              <RecommendationsGrid
                assetType="MUTUAL_FUND"
                onDelete={isAdmin ? deleteRecommendation : undefined} />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Mobile floating button for adding recommendations */}
      {isAdmin && (
        <div className="md:hidden fixed bottom-20 right-4 z-40">
          <Dialog open={isRecModalOpen} onOpenChange={setIsRecModalOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-full h-14 w-14 shadow-lg">
                <Plus className="h-6 w-6" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Recommendation</DialogTitle>
              </DialogHeader>
              <RecommendationForm onSubmit={addRecommendation} />
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}
