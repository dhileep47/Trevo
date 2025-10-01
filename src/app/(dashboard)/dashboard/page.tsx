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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const { isAdmin } = useIsAdmin();
  const queryClient = useQueryClient();
  const [isRecModalOpen, setIsRecModalOpen] = useState(false);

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
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Error: ${errorMessage}`);
      throw error;
    }
  };

  return (
    <div className="space-y-8">
      {/* SaaS-Style Header */}
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <div className="h-4 w-4 rounded-full bg-white/20"></div>
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Portfolio Overview</h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                  <span>Live data • Last updated {new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2 text-sm">
              <div className="px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                <span className="font-medium">{portfolioStats?.items?.length || 0} Active</span>
              </div>
              <div className={`px-3 py-1 rounded-full ${portfolioStats?.percentageGain > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
                <span className="font-medium">{portfolioStats?.percentageGain > 0 ? '+' : ''}{portfolioStats?.percentageGain?.toFixed(1) || '0'}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Portfolio Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${portfolioStats?.totalValue?.toFixed(2) || "0.00"}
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
              ${portfolioStats?.totalGain?.toFixed(2) || "0.00"}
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
          {isAdmin && (
            <Dialog open={isRecModalOpen} onOpenChange={setIsRecModalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Recommendation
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

        <RecommendationsList />
      </div>
    </div>
  );
}
