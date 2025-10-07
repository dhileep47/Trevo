import axios from "axios";
import { StockPrice, MarketIndex } from "@/types";

// Convert Indian stock symbols to proper Yahoo Finance format
export function normalizeIndianSymbol(symbol: string): string {
  // Remove any existing suffixes (.NS, .BO, etc.)
  const cleanSymbol = symbol.replace(/\.(NS|BO|BOM|DEL)$/, '');

  // All Indian stocks default to NSE (National Stock Exchange)
  return `${cleanSymbol}.NS`;
}

// Validate if a symbol looks like a legitimate Indian stock
export function isValidIndianStockSymbol(symbol: string): boolean {
  // Remove exchange suffixes for validation
  const cleanSymbol = symbol.replace(/\.(NS|BO|BOM|DEL)$/, '');

  // Indian stock symbols typically:
  // - 3-15 characters long
  // - Alphanumeric (no spaces)
  // - Often end with numbers or abbreviations
  // - Banks typically end with "BANK", stocks like "LIMITED"/"LTD" use abbreviations

  const validPattern = /^[A-Z]{3,15}$/; // 3-15 uppercase letters only
  const commonSuffixes = ['BANK', 'LTD', 'CORP', 'LIMITED'];

  // Basic pattern validation
  if (!validPattern.test(cleanSymbol)) {
    return false;
  }

  // Special handling for common Indian stock naming conventions
  if (commonSuffixes.some(suffix => cleanSymbol.includes(suffix))) {
    return true;
  }

  // Allow numeric suffixes (common in Indian stocks)
  if (/\d$/.test(cleanSymbol)) {
    return true;
  }

  return true; // Be permissive for edge cases
}

// Search for Indian stock tickers via our API route (CORS-safe)
// Popular Indian stocks for fallback
const FALLBACK_STOCKS = [
  { symbol: "RELIANCE", name: "Reliance Industries Limited", type: "EQUITY" },
  { symbol: "TCS", name: "Tata Consultancy Services Limited", type: "EQUITY" },
  { symbol: "HDFCBANK", name: "HDFC Bank Limited", type: "EQUITY" },
  { symbol: "ICICIBANK", name: "ICICI Bank Limited", type: "EQUITY" },
  { symbol: "INFY", name: "Infosys Limited", type: "EQUITY" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever Limited", type: "EQUITY" },
  { symbol: "ITC", name: "ITC Limited", type: "EQUITY" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel Limited", type: "EQUITY" },
  { symbol: "LTIM", name: "LTIMindtree Limited", type: "EQUITY" },
  { symbol: "MARUTI", name: "Maruti Suzuki India Limited", type: "EQUITY" },
];

export async function searchIndianStocks(query: string): Promise<Array<{symbol: string, name: string, type: string}>> {
  try {
    const response = await fetch(`/api/stock-search?q=${encodeURIComponent(query)}`);

    if (!response.ok) {
      throw new Error('Search request failed');
    }

    const data = await response.json();
    const results = data.results || [];

    // If no results from API and query is short, show popular stocks
    if (results.length === 0 && query.length >= 1) {
      return FALLBACK_STOCKS.filter(stock =>
        stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
        stock.name.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
    }

    return results;
  } catch (error) {
    console.error('Error searching Indian stocks:', error);

    // Return fallback stocks on error for popular searches
    if (query.length >= 1) {
      return FALLBACK_STOCKS.filter(stock =>
        stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
        stock.name.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
    }

    return [];
  }
}

export async function getStockPrice(symbol: string): Promise<StockPrice> {
  // Normalize symbol for Indian markets
  const yahooSymbol = normalizeIndianSymbol(symbol);

  try {
    // Use Yahoo Finance Chart API for real-time data
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?period1=${Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000)}&period2=${Math.floor(Date.now() / 1000)}&interval=1m&includePrePost=false`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache'
      },
      timeout: 10000
    });

    const chart = response.data.chart;
    if (!chart || !chart.result || !chart.result[0]) {
      throw new Error(`No data available for symbol: ${symbol}`);
    }

    const meta = chart.result[0].meta;
    const currentPrice = meta.regularMarketPrice;

    if (!currentPrice) {
      throw new Error(`No price data available for ${symbol}`);
    }

    return {
      symbol: symbol.replace(/\.NS$|\.BO$/, ''), // Clean symbol for display
      fullSymbol: yahooSymbol, // Keep full Yahoo symbol internally
      price: parseFloat(currentPrice.toFixed(2)),
      previousClose: meta.chartPreviousClose || meta.previousClose,
      currency: meta.currency || 'INR',
      lastUpdated: new Date(meta.regularMarketTime * 1000).toISOString(),
      volume: meta.regularMarketVolume,
      marketState: meta.marketState || 'REGULAR'
    } as StockPrice;

  } catch (error: any) {
    console.error(`Error fetching price for ${symbol}:`, error.message);

    // Try with BOM (if .NS didn't work, try .BO)
    if (yahooSymbol.endsWith('.NS')) {
      const boSymbol = symbol.replace(/\.NS$/, '.BO');
      try {
        const fallbackResponse = await axios.get(`https://query1.finance.yahoo.com/v8/finance/chart/${boSymbol}`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          timeout: 5000
        });

        const fallbackMeta = fallbackResponse.data.chart.result?.[0]?.meta;
        if (fallbackMeta?.regularMarketPrice) {
          return {
            symbol: symbol.replace(/\.BO$|\.NS$/, ''),
            fullSymbol: boSymbol,
            price: parseFloat(fallbackMeta.regularMarketPrice.toFixed(2)),
            previousClose: fallbackMeta.chartPreviousClose,
            currency: fallbackMeta.currency || 'INR',
            lastUpdated: new Date(fallbackMeta.regularMarketTime * 1000).toISOString(),
            volume: fallbackMeta.regularMarketVolume,
            marketState: fallbackMeta.marketState || 'REGULAR'
          } as StockPrice;
        }
      } catch (fallbackError) {
        console.error(`Fallback fetch also failed for ${symbol}`);
      }
    }

    throw new Error(`Could not fetch price for ${symbol}. Please check the ticker symbol.`);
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
