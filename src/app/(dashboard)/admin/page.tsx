"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useIsAdmin } from "@/hooks/use-role";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PortfolioItemCard } from "@/components/cards";

interface SuggestionFormProps {
  portfolioItemId: string;
  onSubmit: (data: { suggestion: string; message: string }) => Promise<void>;
}

function SuggestionForm({ portfolioItemId, onSubmit }: SuggestionFormProps) {
  const [suggestion, setSuggestion] = useState<"BUY" | "SELL" | "HOLD">("HOLD");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ suggestion, message });
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Suggestion</label>
        <select
          value={suggestion}
          onChange={(e) => setSuggestion(e.target.value as any)}
          className="mt-1 block w-full rounded-md border border-gray-300 p-2 dark:border-gray-600 dark:bg-gray-800"
          disabled={isSubmitting}
        >
          <option value="BUY">Buy</option>
          <option value="SELL">Sell</option>
          <option value="HOLD">Hold</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 p-2 dark:border-gray-600 dark:bg-gray-800"
          rows={3}
          placeholder="Optional message..."
          disabled={isSubmitting}
        />
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Adding Suggestion..." : "Add Suggestion"}
      </Button>
    </form>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAdmin, isLoading: isLoadingRole } = useIsAdmin();

  // Redirect non-admin users
  useEffect(() => {
    if (!isLoadingRole && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, isLoadingRole, router]);

  const { data: portfolios } = useQuery({
    queryKey: ["allPortfolios"],
    queryFn: async () => {
      const response = await fetch("/api/admin/portfolios");
      if (!response.ok) throw new Error("Failed to fetch portfolios");
      return response.json();
    },
    enabled: isAdmin,
  });

  const addSuggestion = async (portfolioItemId: string, data: any) => {
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          portfolioItemId,
          suggestion: data.suggestion,
          message: data.message,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add suggestion");
      }

      // Invalidate the portfolios query to refetch
      queryClient.invalidateQueries({ queryKey: ["allPortfolios"] });
    } catch (error) {
      console.error("Error adding suggestion:", error);
      throw error;
    }
  };

  if (isLoadingRole || !isAdmin) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* SaaS-Style Admin Header */}
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                <div className="h-4 w-4 rounded-full bg-white/20" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-orange-500"></span>
                  <span>Admin access • {portfolios?.length || 0} active portfolios</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2 text-sm">
              <div className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
                <span className="font-medium">Admin Mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {portfolios?.map((userPortfolio: any) => (
        <Card key={userPortfolio.userId} className="p-6">
          <h3 className="text-xl font-bold mb-4">
            Portfolio - {userPortfolio.userEmail}
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {userPortfolio.items.map((item: any) => (
              <div key={item.id}>
                <PortfolioItemCard
                  id={item.id}
                  ticker={item.ticker}
                  name={item.name || item.ticker}
                  quantity={item.quantity}
                  buyPrice={item.buyPrice}
                  currentPrice={item.currentPrice}
                  buyDate={new Date(item.buyDate)}
                  suggestions={item.suggestions}
                />
                <div className="mt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" className="w-full">
                        Add Suggestion
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>
                          Add Suggestion for {item.ticker}
                        </DialogTitle>
                      </DialogHeader>
                      <SuggestionForm
                        portfolioItemId={item.id}
                        onSubmit={(data) => addSuggestion(item.id, data)}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
