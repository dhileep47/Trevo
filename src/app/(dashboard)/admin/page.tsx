"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useIsAdmin } from "@/hooks/use-role";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  TrendingUp,
  Building2,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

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

      {/* Key Metrics Grid - Hidden on mobile for focused UX */}
      <div className="hidden md:grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Active investors
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Portfolio Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
            <p className="text-xs text-muted-foreground">
              Total assets under management
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Investments
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInvestments}</div>
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <span className="flex items-center">
                <TrendingUp className="mr-1 h-3 w-3" />
                {totalStocks} stocks
              </span>
              <span className="flex items-center">
                <Building2 className="mr-1 h-3 w-3" />
                {totalMutualFunds} MF
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recommendations
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecommendations}</div>
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <span className="flex items-center">
                <TrendingUp className="mr-1 h-3 w-3" />
                {stockRecommendations} stock
              </span>
              <span className="flex items-center">
                <Building2 className="mr-1 h-3 w-3" />
                {mfRecommendations} MF
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Asset Type Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span>Stock Investments</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold text-blue-600">{totalStocks}</div>
            <p className="text-sm text-muted-foreground">
              Total stock positions across all portfolios
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-green-600" />
              <span>Mutual Funds</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold text-green-600">{totalMutualFunds}</div>
            <p className="text-sm text-muted-foreground">
              Total mutual fund positions across all portfolios
            </p>
          </CardContent>
        </Card>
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

      {/* Desktop User Management */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">User Portfolio Management</CardTitle>
          <p className="text-sm text-muted-foreground">
            Monitor and manage all user portfolios from a central dashboard
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolios?.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No user portfolios yet</p>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {portfolios?.map((userPortfolio: any) => (
                  <Card key={userPortfolio.userId} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src="" />
                            <AvatarFallback>
                              {userPortfolio.userEmail?.charAt(0).toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{userPortfolio.userEmail}</p>
                            <p className="text-xs text-muted-foreground">
                              {userPortfolio.items?.length || 0} investments
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Value</span>
                        <span className="font-semibold">
                          ₹{(userPortfolio.items?.reduce((sum: number, item: any) =>
                            sum + (item.currentPrice * item.quantity), 0) || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Stocks</span>
                        <span className="text-sm">
                          {userPortfolio.items?.filter((item: any) => item.asset_type === "STOCK").length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Mutual Funds</span>
                        <span className="text-sm">
                          {userPortfolio.items?.filter((item: any) => item.asset_type === "MUTUAL_FUND").length || 0}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => router.push(`/admin/user/${userPortfolio.userId}`)}
                      >
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
