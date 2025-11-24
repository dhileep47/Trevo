"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useIsAdmin } from "@/hooks/use-role";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle } from "@/components/reactbits/Card";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Building2,
  DollarSign,
  Target,
  MessageCircle,
  Plus,
  User,
} from "lucide-react";
import { PortfolioList } from "@/components/portfolio-list";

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

export default function AdminUserPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAdmin, isLoading: isLoadingRole } = useIsAdmin();
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [selectedPortfolioItemId, setSelectedPortfolioItemId] = useState<string>("");

  const userId = params.userId as string;

  // Redirect non-admin users
  useEffect(() => {
    if (!isLoadingRole && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, isLoadingRole, router]);

  const { data: userPortfolio, isLoading: isLoadingPortfolio } = useQuery({
    queryKey: ["userPortfolio", userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/portfolios?userId=${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user portfolio");
      return response.json();
    },
    enabled: isAdmin && !!userId,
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

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["userPortfolio", userId] });
      setIsSuggestionModalOpen(false);
    } catch (error) {
      console.error("Error adding suggestion:", error);
      throw error;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/portfolio/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete portfolio item");

      // Refresh the portfolio data
      queryClient.invalidateQueries({ queryKey: ["userPortfolio", userId] });
    } catch (error) {
      console.error("Error deleting portfolio item:", error);
      alert("Failed to delete portfolio item");
    }
  };

  if (isLoadingRole || !isAdmin) {
    return null;
  }

  if (isLoadingPortfolio) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!userPortfolio) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() => router.push("/admin")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Admin Dashboard
        </Button>
        <div className="text-center py-8">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">User not found</p>
        </div>
      </div>
    );
  }

  // Calculate portfolio statistics
  const totalValue = userPortfolio.items?.reduce((sum: number, item: any) =>
    sum + (item.currentPrice * item.quantity), 0) || 0;

  const totalInvestments = userPortfolio.items?.length || 0;
  const stockCount = userPortfolio.items?.filter((item: any) => item.asset_type === "STOCK").length || 0;
  const mfCount = userPortfolio.items?.filter((item: any) => item.asset_type === "MUTUAL_FUND").length || 0;

  const totalCost = userPortfolio.items?.reduce((sum: number, item: any) =>
    sum + (item.buyPrice * item.quantity), 0) || 0;

  const totalGain = totalValue - totalCost;
  const percentageGain = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Header with Back Button - Mobile-optimized */}
      <div className="space-y-4">
        {/* Mobile: Stacked layout */}
        <div className="md:hidden flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/admin")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div className="flex items-center space-x-2 text-sm">
            <div className="inline-block w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-muted-foreground">Active User</span>
          </div>
        </div>

        {/* User Profile Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <Avatar className="h-12 w-12 border shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="text-lg">
                {userPortfolio.userEmail?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl md:text-2xl font-bold truncate">{userPortfolio.userEmail}</h1>
              <p className="text-sm text-muted-foreground hidden md:block">User Portfolio Management</p>
              <p className="text-sm text-muted-foreground md:hidden">Portfolio Management</p>
            </div>
          </div>

          {/* Desktop: Back button in header */}
          <div className="hidden md:flex items-center space-x-4 ml-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/admin")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admin
            </Button>
            <div className="flex items-center space-x-2 text-sm">
              <div className="inline-block w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-muted-foreground">Active User</span>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Overview Cards - Hidden on mobile for focused UX */}
      <div className="hidden md:grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Return</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{totalGain.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">
              {percentageGain.toFixed(2)}% return
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInvestments}</div>
            <div className="flex items-center space-x-3 text-xs text-muted-foreground">
              <span className="flex items-center">
                <TrendingUp className="mr-1 h-3 w-3" />
                {stockCount} stocks
              </span>
              <span className="flex items-center">
                <Building2 className="mr-1 h-3 w-3" />
                {mfCount} MF
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suggestions</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userPortfolio.items?.reduce((sum: number, item: any) =>
                sum + (item.suggestions?.length || 0), 0) || 0}
            </div>
            <p className="text-xs text-muted-foreground">Admin suggestions</p>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Portfolio Items</span>
            </div>
            <Dialog open={isSuggestionModalOpen} onOpenChange={setIsSuggestionModalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Suggestion
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Suggestion to Portfolio</DialogTitle>
                </DialogHeader>
                <SuggestionForm
                  portfolioItemId={selectedPortfolioItemId}
                  onSubmit={(data) => addSuggestion(selectedPortfolioItemId, data)}
                />
              </DialogContent>
            </Dialog>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            View and manage {userPortfolio.userEmail}'s investment portfolio
          </p>
        </CardHeader>
        <CardContent>
          {/* Display portfolio items */}
          <div className="space-y-4">
            {userPortfolio.items?.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No portfolio items yet</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Render portfolio items directly in admin view */}
                {userPortfolio.items?.map((item: any) => (
                  <div key={item.id} className="space-y-2">
                    {/* Portfolio Item Card - simplified for admin view */}
                    <Card>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{item.ticker}</h3>
                          <div className="flex items-center space-x-2">
                            {item.asset_type === "STOCK" ? (
                              <TrendingUp className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Building2 className="h-4 w-4 text-green-600" />
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="text-sm">
                          <span className="text-muted-foreground">Quantity:</span> {item.quantity}
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">Buy Price:</span> ₹{item.buyPrice?.toFixed(2)}
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">Current Value:</span> ₹{(item.currentPrice * item.quantity)?.toFixed(2)}
                        </div>
                        {/* Add suggestion form trigger */}
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setSelectedPortfolioItemId(item.id);
                            setIsSuggestionModalOpen(true);
                          }}
                        >
                          Add Suggestion
                        </Button>
                      </CardContent>
                    </Card>
                    {/* Show existing suggestions */}
                    {item.suggestions?.map((suggestion: any, index: number) => (
                      <Card key={index} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className={`font-medium ${
                              suggestion.suggestion === 'BUY' ? 'text-green-600' :
                              suggestion.suggestion === 'SELL' ? 'text-red-600' : 'text-yellow-600'
                            }`}>
                              {suggestion.suggestion}
                            </span>
                            <span className="text-muted-foreground">
                              {new Date(suggestion.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {suggestion.message && (
                            <p className="text-xs text-muted-foreground mt-1">{suggestion.message}</p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
