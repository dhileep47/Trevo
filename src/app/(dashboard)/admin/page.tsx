"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useIsAdmin } from "@/hooks/use-role";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle } from "@/components/reactbits/Card";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  TrendingUp,
  Building2,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  ChevronRight,
  MessageSquarePlus,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AnimatedInput as Input } from "@/components/reactbits/Input";

export default function AdminPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAdmin, isLoading: isLoadingRole } = useIsAdmin();
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [selectedPortfolioItemId, setSelectedPortfolioItemId] = useState<string>("");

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

  const { data: recommendations } = useQuery({
    queryKey: ["recommendations"],
    queryFn: async () => {
      const response = await fetch("/api/recommendations");
      if (!response.ok) throw new Error("Failed to fetch recommendations");
      return response.json();
    },
    enabled: isAdmin,
  });

  if (isLoadingRole || !isAdmin) {
    return null;
  }

  // Calculate insights
  const totalUsers = portfolios?.length || 0;
  const totalInvestments = portfolios?.reduce(
    (sum: number, user: any) => sum + (user.items?.length || 0),
    0
  ) || 0;

  const totalStocks = portfolios?.reduce(
    (sum: number, user: any) =>
      sum + (user.items?.filter((item: any) => item.asset_type === "STOCK").length || 0),
    0
  ) || 0;

  const totalMutualFunds = portfolios?.reduce(
    (sum: number, userPortfolio: any) =>
      sum + (userPortfolio.items?.filter((item: any) => item.asset_type === "MUTUAL_FUND").length || 0),
    0
  ) || 0;

  const totalRecommendations = recommendations?.length || 0;
  const stockRecommendations = recommendations?.filter((r: any) => r.asset_type === "STOCK").length || 0;
  const mfRecommendations = recommendations?.filter((r: any) => r.asset_type === "MUTUAL_FUND").length || 0;

  // Calculate total portfolio value
  const totalValue = portfolios?.reduce((sum: number, user: any) => {
    return sum + (user.items?.reduce((userSum: number, item: any) =>
      userSum + (item.currentPrice * item.quantity), 0) || 0);
  }, 0) || 0;

  // Toggle row expansion
  const toggleRowExpansion = (userId: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(userId)) {
      newExpandedRows.delete(userId);
    } else {
      newExpandedRows.add(userId);
    }
    setExpandedRows(newExpandedRows);
  };

  // Handle suggestion creation
  const handleCreateSuggestion = (portfolioItemId: string) => {
    setSelectedPortfolioItemId(portfolioItemId);
    setIsSuggestionModalOpen(true);
  };

  // Handle suggestion form submission
  const handleSubmitSuggestion = async (data: { suggestion: string; message: string }) => {
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          portfolioItemId: selectedPortfolioItemId,
          suggestion: data.suggestion,
          message: data.message,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add suggestion");
      }

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["allPortfolios"] });

      setIsSuggestionModalOpen(false);
      setSelectedPortfolioItemId("");
    } catch (error) {
      console.error("Error adding suggestion:", error);
      throw error;
    }
  };

  return (
    <div className="space-y-8">
      {/* SaaS-Style Admin Header */}
      <div className="relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span>Active portfolio management • {totalUsers} users monitored</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium inline-flex items-center">
              <Users className="mr-1 h-3 w-3" />
              Admin Access
            </div>
          </div>
        </div>
      </div>



      {/* User Management Section - Mobile-First Design */}
      <div className="md:hidden space-y-6">
        {/* Mobile Header */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Manage Users</h2>
          <p className="text-sm text-muted-foreground">
            Add suggestions and monitor portfolios
          </p>
        </div>

        {portfolios?.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground mb-2">No Users Yet</p>
            <p className="text-sm text-muted-foreground">Users will appear here when they start investing</p>
          </div>
        ) : (
          <div className="space-y-4">
            {portfolios?.map((userPortfolio: any) => (
              <div key={userPortfolio.userId} className="bg-card border rounded-xl p-5 shadow-sm">
                {/* User Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src="" />
                      <AvatarFallback className="text-sm font-semibold">
                        {userPortfolio.userEmail?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-base">{userPortfolio.userEmail}</p>
                      <p className="text-sm text-muted-foreground">
                        {userPortfolio.items?.length || 0} investment{(userPortfolio.items?.length || 0) !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Metrics - Single Row */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">
                      ₹{(userPortfolio.items?.reduce((sum: number, item: any) =>
                        sum + (item.currentPrice * item.quantity), 0) || 0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Portfolio</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold">
                      {userPortfolio.items?.filter((item: any) => item.asset_type === "STOCK").length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Stocks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold">
                      {userPortfolio.items?.filter((item: any) => item.asset_type === "MUTUAL_FUND").length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">MF</p>
                  </div>
                </div>

                {/* Action Button */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="flex items-center justify-center space-x-2"
                    onClick={() => router.push(`/admin/user/${userPortfolio.userId}`)}
                  >
                    <Target className="h-4 w-4" />
                    <span>View</span>
                  </Button>
                  <Button
                    size="lg"
                    className="flex items-center justify-center space-x-2"
                    onClick={() => router.push(`/admin/user/${userPortfolio.userId}`)}
                  >
                    <Target className="h-4 w-4" />
                    <span>Manage</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Portfolio Management Data Table - Mobile Responsive */}
      <div className="block space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">User Portfolio Management</h2>
            <p className="text-sm text-muted-foreground">
              High-performance monitoring and management dashboard
            </p>
          </div>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <span>Sort by headers • Filter available</span>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {portfolios?.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground mb-2">No User Portfolios Yet</p>
                <p className="text-sm text-muted-foreground">Users will appear here when they start investing</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30">
                    <tr className="border-b border-border">
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider">
                        User/Email - Portfolio Items
                      </th>
                      <th className="text-right p-4 font-semibold cursor-pointer hover:bg-muted/30 transition-colors text-xs uppercase tracking-wider">
                        Current Value
                      </th>
                      <th className="text-right p-4 font-semibold cursor-pointer hover:bg-muted/30 transition-colors text-xs uppercase tracking-wider">
                        Avg. Buy Price
                      </th>
                      <th className="text-right p-4 font-semibold cursor-pointer hover:bg-muted/30 transition-colors text-xs uppercase tracking-wider">
                        Qty
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolios?.map((userPortfolio: any) => {
                      const isExpanded = expandedRows.has(userPortfolio.userId);
                      const portfolioValue = userPortfolio.items?.reduce((sum: number, item: any) =>
                        sum + (item.currentPrice * item.quantity), 0) || 0;

                      const totalCost = userPortfolio.items?.reduce((sum: number, item: any) =>
                        sum + (item.buyPrice * item.quantity), 0) || 0;

                      const totalReturn = portfolioValue - totalCost;
                      const returnPercentage = totalCost > 0 ? (totalReturn / totalCost) * 100 : 0;

                      return (
                        <React.Fragment key={userPortfolio.userId}>
                          {/* Master Row */}
                          <tr
                            key={userPortfolio.userId}
                            className="border-b hover:bg-muted/30 transition-colors cursor-pointer"
                            onClick={() => toggleRowExpansion(userPortfolio.userId)}
                          >
                            <td className="p-4">
                              <div className="flex items-center space-x-3">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-0 h-4 w-4"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRowExpansion(userPortfolio.userId);
                                  }}
                                >
                                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </Button>
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src="" />
                                  <AvatarFallback className="text-xs">
                                    {userPortfolio.userEmail?.charAt(0).toUpperCase() || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium text-sm">{userPortfolio.userEmail}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {userPortfolio.items?.length || 0} investments • Total: ₹{portfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })} • <span className={`text-base font-semibold ${totalReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>{totalReturn >= 0 ? '+' : ''}{returnPercentage.toFixed(1)}%</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <div className="font-semibold">
                                ₹{portfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <div className="font-semibold">
                                ₹{(totalCost / (userPortfolio.items?.length || 1)).toFixed(0)}
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <div className="font-semibold">{userPortfolio.items?.length || 0}</div>
                            </td>
                            <td className="p-4 text-center">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/admin/user/${userPortfolio.userId}`);
                                }}
                                className="text-xs"
                              >
                                <Target className="h-3 w-3 mr-1" />
                                View Profile
                              </Button>
                            </td>
                          </tr>

                          {/* Detail Rows - Portfolio Items */}
                          {isExpanded && userPortfolio.items?.map((item: any) => (
                            <tr key={`detail-${item.id}`} className="bg-muted/10 border-b border-border/30 hover:bg-muted/20 transition-colors">
                              <td className="p-4 pl-12">
                                <div className="flex items-center space-x-3">
                                  <div className={`w-3 h-3 rounded-full ${item.asset_type === 'STOCK' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                                  <div>
                                    <div className="font-medium text-sm">{item.ticker}</div>
                                    <div className="text-xs text-muted-foreground">{item.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <div className="font-semibold">
                                  ₹{(item.currentPrice * item.quantity).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  ₹{item.currentPrice?.toFixed(2)} each
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <div className="font-medium">
                                  ₹{item.buyPrice?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <div className="font-medium">{item.quantity}</div>
                              </td>
                              <td className="p-4 text-center">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleCreateSuggestion(item.id)}
                                  className="text-xs"
                                >
                                  <MessageSquarePlus className="h-3 w-3 mr-1" />
                                  Suggest
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Suggestion Modal */}
      <Dialog open={isSuggestionModalOpen} onOpenChange={setIsSuggestionModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Suggestion</DialogTitle>
            <DialogDescription>
              Add a suggestion for this portfolio item to help the user make better investment decisions.
            </DialogDescription>
          </DialogHeader>
          <SuggestionForm
            portfolioItemId={selectedPortfolioItemId}
            onSubmit={handleSubmitSuggestion}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Inline Suggestion Form Component
function SuggestionForm({ portfolioItemId, onSubmit }: { portfolioItemId: string; onSubmit: (data: { suggestion: string; message: string }) => Promise<void> }) {
  const [suggestion, setSuggestion] = useState<"BUY" | "SELL" | "HOLD">("HOLD");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ suggestion, message });
      setSuggestion("HOLD");
      setMessage("");
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Suggestion Type
        </label>
        <Select value={suggestion} onValueChange={(value: "BUY" | "SELL" | "HOLD") => setSuggestion(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="BUY">Buy - Strong recommendation to purchase</SelectItem>
            <SelectItem value="SELL">Sell - Recommendation to liquidate position</SelectItem>
            <SelectItem value="HOLD">Hold - Maintain current position</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Message (Optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
          placeholder="Provide detailed reasoning for this suggestion..."
          disabled={isSubmitting}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setSuggestion("HOLD");
            setMessage("");
          }}
          disabled={isSubmitting}
        >
          Reset
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Adding Suggestion..." : "Add Suggestion"}
        </Button>
      </div>
    </form>
  );
}
