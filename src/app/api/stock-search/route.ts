import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ error: "Query parameter is required" }, { status: 400 });
    }

    // Prepare search query for Indian stocks
    const searchTerm = query.trim();

    // Use Yahoo Finance API with specific Indian market focus
    const searchUrl = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(searchTerm)}&quotesCount=8&newsCount=0&enableEnhancedTrivialQuery=true&region=IN&country=IN`;

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Origin': 'https://finance.yahoo.com',
        'Referer': 'https://finance.yahoo.com'
      },
      timeout: 10000
    });

    const results = response.data.quotes || [];

    // Strictly filter for Indian stocks only (NSE/BSE only)
    let indianStocks = results
      .filter((quote: any) => {
        const symbol = quote.symbol || '';

        // Only accept NSE (.NS) and BSE (.BO) stocks
        // They must clearly be Indian exchanges
        return symbol &&
               (symbol.endsWith('.NS') || symbol.endsWith('.BO')) &&
               (quote.exchange === 'NSE' || quote.exchange === 'BSE' ||
                quote.market === 'in.market' || symbol.includes('.NS') || symbol.includes('.BO'));
      })
      .map((quote: any) => ({
        symbol: quote.symbol.replace(/\.NS$|\.BO$/, ''), // Clean display symbol
        name: quote.shortname || quote.longname ||
              quote.symbol.replace(/\.NS$|\.BO$/, '') || 'Unknown Company',
        type: quote.quoteType || 'EQUITY',
        exchange: quote.exchange === 'NSE' ? 'NSE' : 'BSE',
        market: 'Indian Market'
      }));

    // If no NSE/BSE stocks found but we have results, be more lenient for fallback
    if (indianStocks.length === 0 && results.length > 0) {
      indianStocks = results
        .filter((quote: any) => {
          const symbol = quote.symbol || '';
          // More lenient: accept any .NS/.BO stocks or Indian-related results
          return symbol &&
                 (symbol.includes('.NS') || symbol.includes('.BO') ||
                  quote.currency === 'INR' ||
                  quote.market === 'in.market' ||
                  (quote.Country && quote.Country.toUpperCase() === 'INDIA'));
        })
        .slice(0, 3) // Just top 3 fallback results
        .map((quote: any) => ({
          symbol: quote.symbol.replace(/\.NS$|\.BO$/, ''),
          name: quote.shortname || quote.longname || quote.symbol.split('.')[0],
          type: quote.quoteType || 'EQUITY',
          exchange: 'NSE', // Default to NSE
          market: 'Indian Market'
        }));
    }

    return NextResponse.json({ results: indianStocks });

  } catch (error: any) {
    console.error('Stock search API error:', error);
    return NextResponse.json(
      { error: "Failed to search stocks", details: error.message },
      { status: 500 }
    );
  }
}
