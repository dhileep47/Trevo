// Common types used across the application

export type UserRole = "ADMIN" | "USER";

export interface Recommendation {
  id: string;
  ticker: string;
  name: string;
  assetType: "STOCK" | "MUTUAL_FUND";
  recommendedPrice: number;
  recommendedAt: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  ticker: string;
  buyDate: string;
  buyPrice: number;
  quantity: number;
  notes?: string;
  createdAt: string;
  currentPrice?: number;
  currentValue?: number;
  unrealizedPL?: number;
  percentageChange?: number;
}

export interface Suggestion {
  id: string;
  portfolioItemId: string;
  adminId: string;
  suggestion: "BUY" | "SELL" | "HOLD";
  message?: string;
  createdAt: string;
}

export interface StockPrice {
  symbol: string;
  price: number;
  lastUpdated: string;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}
