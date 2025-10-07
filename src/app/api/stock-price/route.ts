import { NextRequest, NextResponse } from "next/server";
import { normalizeIndianSymbol } from "@/lib/stock-price";
import axios from "axios";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");

  if (!symbol) {
    return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
  }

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
        'Cache-Control': 'no-cache',
        'Origin': 'https://finance.yahoo.com'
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

    const priceData = {
      symbol: symbol.replace(/\.NS$|\.BO$/, ''), // Clean symbol for display
      fullSymbol: yahooSymbol, // Keep full Yahoo symbol internally
      price: parseFloat(currentPrice.toFixed(2)),
      previousClose: meta.chartPreviousClose || meta.previousClose || 0,
      currency: meta.currency || 'INR',
      lastUpdated: new Date(meta.regularMarketTime * 1000).toISOString(),
      volume: meta.regularMarketVolume || 0,
      marketState: meta.marketState || 'REGULAR'
    };

    return NextResponse.json(priceData);

  } catch (error: any) {
    console.error(`Error fetching price for ${symbol}:`, error.message);

    // Try with BOM (if .NS didn't work, try .BO)
    if (yahooSymbol.endsWith('.NS')) {
      const boSymbol = symbol.replace(/\.NS$/, '.BO');
      try {
        console.log(`Trying fallback with BSE symbol: ${boSymbol}`);
        const fallbackResponse = await axios.get(`https://query1.finance.yahoo.com/v8/finance/chart/${boSymbol}`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          timeout: 5000
        });

        const fallbackMeta = fallbackResponse.data.chart.result?.[0]?.meta;
        if (fallbackMeta?.regularMarketPrice) {
          const fallbackPriceData = {
            symbol: symbol.replace(/\.BO$|\.NS$/, ''),
            fullSymbol: boSymbol,
            price: parseFloat(fallbackMeta.regularMarketPrice.toFixed(2)),
            previousClose: fallbackMeta.chartPreviousClose || fallbackMeta.previousClose || 0,
            currency: fallbackMeta.currency || 'INR',
            lastUpdated: new Date(fallbackMeta.regularMarketTime * 1000).toISOString(),
            volume: fallbackMeta.regularMarketVolume || 0,
            marketState: fallbackMeta.marketState || 'REGULAR'
          };

          return NextResponse.json(fallbackPriceData);
        }
      } catch (fallbackError) {
        console.error(`Fallback fetch also failed for ${symbol}:`, fallbackError);
      }
    }

    return NextResponse.json(
      {
        error: `Stock symbol "${symbol}" not found`,
        message: `Could not fetch price for ${symbol}. This stock may not be listed on NSE/BSE exchanges, or the ticker symbol may be incorrect. Please check the ticker symbol using the "Ticker Help" button.`
      },
      { status: 404 }
    );
  }
}
