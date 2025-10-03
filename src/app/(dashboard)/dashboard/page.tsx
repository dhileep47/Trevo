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
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { RecommendationForm } from "@/components/forms/recommendation-form";
import { RecommendationsList } from "@/components/recommendations-list";
import { MarketTicker } from "@/components/market-ticker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
      <div className="hidden lg:grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
      </div>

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

        <RecommendationsList onDelete={isAdmin ? deleteRecommendation : undefined} />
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
