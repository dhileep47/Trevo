// Common types used across the application

export type UserRole = "ADMIN" | "USER";

export interface Recommendation {
  id: string;
  ticker: string;
  name: string;
  asset_type: "STOCK" | "MUTUAL_FUND";
  recommended_price: number;
  recommended_at: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  ticker: string;
  name: string; // Stock company name for UI display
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
  fullSymbol?: string;
  price: number;
  previousClose?: number;
  currency?: string;
  lastUpdated: string;
  volume?: number;
  marketState?: string;
}

export interface StockSuggestion {
  symbol: string;
  name: string;
  type: string;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}
