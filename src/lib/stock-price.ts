import axios from "axios";
import { StockPrice, MarketIndex } from "@/types";

export async function getStockPrice(symbol: string): Promise<StockPrice> {
  // Alpha Vantage implementation
  if (process.env.ALPHA_VANTAGE_API_KEY) {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;

    try {
      const response = await axios.get(url);
      const data = response.data["Global Quote"];

      if (!data || !data["05. price"]) {
        throw new Error("Invalid response from Alpha Vantage");
      }

      return {
        symbol,
        price: parseFloat(data["05. price"]),
        lastUpdated: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Error fetching stock price from Alpha Vantage:", error);
      throw error;
    }
  }

  // Yahoo Finance implementation (fallback)
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`;

  try {
    const response = await axios.get(url);
    const price = response.data.chart.result[0].meta.regularMarketPrice;

    if (!price) {
      throw new Error("Invalid response from Yahoo Finance");
    }

    return {
      symbol,
      price,
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error fetching stock price from Yahoo Finance:", error);
    throw error;
  }
}

export async function getMarketIndices(): Promise<MarketIndex[]> {
  // For demo purposes, we'll return mock data similar to the image
  // In production, you would fetch from Alpha Vantage or another market data provider
  const mockIndices: MarketIndex[] = [
    {
      symbol: "NIFTY",
      name: "NIFTY 50",
      price: 24820.65,
      change: 209.50,
      changePercent: 0.85,
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "SENSEX",
      name: "SENSEX",
      price: 80949.58,
      change: 681.96,
      changePercent: 0.85,
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "BANKNIFTY",
      name: "BANK NIFTY",
      price: 55385.90,
      change: 750.05,
      changePercent: 1.37,
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "MIDCPNIFTY",
      name: "MIDCAP NIFTY",
      price: 12691.95,
      change: 92.70,
      changePercent: 0.74,
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "FINNIFTY",
      name: "FIN NIFTY",
      price: 24567.80,
      change: 123.45,
      changePercent: 0.51,
      lastUpdated: new Date().toISOString(),
    },
  ];

  return mockIndices;

  // Alpha Vantage doesn't provide Indian market indices directly
  // For production, consider using:
  // 1. NSE/BSE APIs
  // 2. Yahoo Finance indices
  // 3. Other financial data providers
}
