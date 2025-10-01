"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PortfolioList } from "@/components/portfolio-list";
import { InvestmentForm } from "@/components/forms/investment-form";

export default function PortfolioPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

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
        throw new Error(`Failed to delete investment: ${response.status} ${errorText}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["portfolioStats"] });
    },
    onError: (error: unknown) => {
      console.error("Error deleting investment:", error);
      alert(`Failed to delete investment: ${error instanceof Error ? error.message : 'Unknown error'}`);
    },
  });

  return (
    <div className="space-y-8">
      {/* SaaS-Style Header */}
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <div className="h-4 w-4 rounded-full bg-white/20"></div>
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Investment Portfolio</h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
                  <span>Real-time tracking • Auto-sync enabled</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient">
                  <Plus className="mr-2 h-4 w-4" />
                  New Investment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Investment</DialogTitle>
                </DialogHeader>
                <InvestmentForm onSubmit={(data) => addInvestmentMutation.mutate(data)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <PortfolioList onDelete={(id) => deleteInvestmentMutation.mutate(id)} />
    </div>
  );
}
