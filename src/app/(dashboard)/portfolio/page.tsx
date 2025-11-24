"use client";

import { useState } from "react";
import { Plus, TrendingUp, Building2, RefreshCw } from "lucide-react";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle } from "@/components/reactbits/Card";
import { PortfolioList } from "@/components/portfolio-list";
import { InvestmentForm } from "@/components/forms/investment-form";

export default function PortfolioPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ["portfolioStats"],
    queryFn: async () => {
      const response = await fetch("/api/portfolio/stats");
      if (!response.ok) throw new Error("Failed to fetch portfolio stats");
      return response.json();
    },
  });

  const addInvestmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to add investment");
      }
      return response.json();
    },
    onSuccess: () => {
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["portfolioStats"] });
    },
    onError: (error) => {
      console.error("Error adding investment:", error);
    },
  });

  const deleteInvestmentMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/portfolio/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to delete investment: ${response.status} ${errorText}`
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["portfolioStats"] });
    },
    onError: (error: unknown) => {
      console.error("Error deleting investment:", error);
      alert(
        `Failed to delete investment: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    },
  });

  return (
    <div className="md:space-y-8">
      {/* SaaS-Style Header */}
      <div className="relative space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <div className="h-4 w-4 rounded-full bg-white/20"></div>
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  Investment Portfolio
                </h1>
              </div>
              {/* Subtle refresh button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetchStats()}
                className="h-6 w-6 p-0 opacity-60 hover:opacity-100 transition-opacity"
                title="Refresh Prices"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-3">
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient">
                  <Plus className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Investment</DialogTitle>
                </DialogHeader>
                <InvestmentForm
                  onSubmit={async (data) => {
                    addInvestmentMutation.mutate(data);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Ultra-Compact Status Bar */}
        <div className="hidden lg:flex items-center justify-between py-3 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border">
          <div className="flex items-center space-x-8">
            <div className="text-sm">
              <span className="text-muted-foreground">Total Value: </span>
              <span className="font-semibold">₹{stats?.totalValue?.toLocaleString('en-IN') || "0"}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Cost: </span>
              <span className="font-semibold">₹{stats?.totalCost?.toLocaleString('en-IN') || "0"}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Gain/Loss: </span>
              <span className={`font-semibold ${(stats?.totalGain || 0) >= 0 ? "text-green-600" : "text-red-600"}`}>
                ₹{(stats?.totalGain || 0).toFixed(0)} ({(stats?.percentageGain || 0).toFixed(1)}%)
              </span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            {stats?.items?.some((item: any) => item.hasValidPrice) ? 'Live Prices' : 'Buy Price Fallback'}
          </div>
        </div>

        {/* Portfolio Items with Tabs */}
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
            <TabsContent value="stocks">
              <PortfolioList
                onDelete={(id) => deleteInvestmentMutation.mutate(id)}
                assetTypeFilter="STOCK"
              />
            </TabsContent>

            <TabsContent value="mutual-funds">
              <PortfolioList
                onDelete={(id) => deleteInvestmentMutation.mutate(id)}
                assetTypeFilter="MUTUAL_FUND"
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>


      {/* Mobile floating button for adding investment */}
      <div className="md:hidden fixed bottom-20 right-4 z-40">
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-full h-14 w-14 shadow-lg">
              <Plus className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Investment</DialogTitle>
            </DialogHeader>
            <InvestmentForm
              onSubmit={async (data) => {
                addInvestmentMutation.mutate(data);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
