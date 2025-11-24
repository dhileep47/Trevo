"use client";

import { useState, useEffect } from "react";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, HelpCircle, Copy, TrendingUp, X } from "lucide-react";
import { searchIndianStocks } from "@/lib/stock-price";
import { toast } from "sonner";
import { StockSuggestion } from "@/types";

// Popular Indian stocks for display
const POPULAR_STOCKS: Array<{symbol: string, name: string, description: string}> = [
  { symbol: "RELIANCE", name: "Reliance Industries Limited", description: "Largest Indian conglomerate" },
  { symbol: "TCS", name: "Tata Consultancy Services Limited", description: "Top IT services company" },
  { symbol: "HDFCBANK", name: "HDFC Bank Limited", description: "Leading private bank" },
  { symbol: "ICICIBANK", name: "ICICI Bank Limited", description: "Major banking & financial services" },
  { symbol: "INFY", name: "Infosys Limited", description: "Technology services & solutions" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel Limited", description: "Telecommunications leader" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever Limited", description: "Consumer goods company" },
  { symbol: "ITC", name: "ITC Limited", description: "Fast-moving consumer goods" },
  { symbol: "MARUTI", name: "Maruti Suzuki India Ltd", description: "Automotive manufacturer" },
  { symbol: "LTIM", name: "LTIMindtree Limited", description: "IT consulting & digital services" },
  { symbol: "LICI", name: "Life Insurance Corporation", description: "Government-owned insurance company" },
  { symbol: "WIPRO", name: "Wipro Limited", description: "IT services & consulting" },
];

interface TickerHelperProps {
  onTickerSelected?: (ticker: string, name: string) => void;
}

interface StockResultCardProps {
  stock: StockSuggestion;
  onCopy: (text: string) => void;
  onSelect: (suggestion: StockSuggestion) => void;
}

function StockResultCard({ stock, onCopy, onSelect }: StockResultCardProps) {
  const [priceData, setPriceData] = useState<any>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const fetchPrice = async () => {
    if (priceData) return; // Already have data

    setIsLoadingPrice(true);
    try {
      const response = await fetch(`/api/stock-price?symbol=${encodeURIComponent(stock.symbol)}`);
      if (response.ok) {
        const data = await response.json();
        setPriceData(data);
      }
    } catch (error) {
      console.error('Failed to fetch price for preview:', error);
    } finally {
      setIsLoadingPrice(false);
    }
  };

  return (
    <div className="relative">
      <div
        className="flex items-start gap-3 p-3 rounded-md hover:bg-accent transition-colors cursor-pointer border-b border-border/50 last:border-0"
        onClick={() => onSelect(stock)}
      >
        <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />

        <div className="flex-1 min-w-0">
          {/* Header with symbol and actions */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-sm truncate">{stock.symbol}</span>
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded-full flex-shrink-0">
                NSE
              </span>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(stock.symbol);
                }}
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDetails(!showDetails);
                  if (!showDetails) fetchPrice();
                }}
              >
                {isLoadingPrice ? (
                  <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>{showDetails ? 'Hide' : 'View'}</span>
                )}
              </Button>
            </div>
          </div>

          {/* Company name */}
          <p className="text-xs text-muted-foreground truncate mb-1">{stock.name}</p>

          {/* Quick price info if available */}
          {priceData && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-green-600">
                ₹{priceData.price?.toLocaleString('en-IN') || 'N/A'}
              </span>
              {priceData.previousClose && (
                <span className={`px-1 py-0.5 rounded text-xs ${
                  (priceData.price > priceData.previousClose) ? 'bg-green-100 text-green-700' :
                  (priceData.price < priceData.previousClose) ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {(priceData.price > priceData.previousClose) ? '+' : ''}
                  {((priceData.price - priceData.previousClose) * 100 / priceData.previousClose).toFixed(1)}%
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {showDetails && priceData && (
        <div className="mt-2 p-3 bg-accent/30 rounded-md border-l-4 border-l-blue-500">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">Market Price:</span>
              <div className="font-semibold">₹{priceData.price?.toLocaleString('en-IN') || 'N/A'}</div>
            </div>

            {priceData.previousClose && (
              <div>
                <span className="text-muted-foreground">Prev Close:</span>
                <div className="font-semibold">₹{priceData.previousClose.toLocaleString('en-IN')}</div>
              </div>
            )}

            {priceData.volume && (
              <div>
                <span className="text-muted-foreground">Volume:</span>
                <div className="font-semibold">{(priceData.volume / 100000).toFixed(1)}L</div>
              </div>
            )}

            {priceData.marketState && (
              <div>
                <span className="text-muted-foreground">Status:</span>
                <div className={`font-semibold ${
                  priceData.marketState === 'REGULAR' ? 'text-green-600' :
                  priceData.marketState === 'CLOSED' ? 'text-orange-600' : 'text-gray-600'
                }`}>
                  {priceData.marketState}
                </div>
              </div>
            )}

            {priceData.currency && (
              <div>
                <span className="text-muted-foreground">Currency:</span>
                <div className="font-semibold uppercase">{priceData.currency}</div>
              </div>
            )}

            {priceData.lastUpdated && (
              <div>
                <span className="text-muted-foreground">Updated:</span>
                <div className="font-semibold text-xs">
                  {new Date(priceData.lastUpdated).toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>

          <div className="mt-2 pt-2 border-t border-border/50">
            <p className="text-xs text-muted-foreground">
              Click anywhere on this card to select and add this stock to your portfolio.
            </p>
          </div>
        </div>
      )}

      {showDetails && isLoadingPrice && (
        <div className="mt-2 p-3 bg-accent/30 rounded-md border-l-4 border-l-blue-500">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
            Loading price details...
          </div>
        </div>
      )}
    </div>
  );
}

export function TickerHelper({ onTickerSelected }: TickerHelperProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StockSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search when debounced query changes
  useEffect(() => {
    const performSearch = async () => {
      if (debouncedQuery.length >= 2) {
        setIsSearching(true);
        try {
          const results = await searchIndianStocks(debouncedQuery);
          setSearchResults(results);
        } catch (error) {
          console.error("Search error:", error);
          toast.error("Error searching for stocks");
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`"${text}" copied to clipboard`);
    } catch (error) {
      console.error("Failed to copy:", error);
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleTickerSelect = (suggestion: StockSuggestion) => {
    copyToClipboard(suggestion.symbol);
    onTickerSelected?.(suggestion.symbol, suggestion.name);
    setShowDialog(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <HelpCircle className="h-3 w-3 mr-1" />
          Ticker Help
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Find Indian Stock Ticker Symbol
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
          {/* Search Input */}
          <div className="flex-shrink-0 relative">
            <Input
              placeholder="Search by company name or ticker (e.g., 'Reliance', 'HDFC', 'TCS')"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
              autoFocus
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                onClick={clearSearch}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Search Results */}
          {searchQuery.length >= 2 && (
            <div className="flex-1 overflow-y-auto border rounded-md bg-background">
              {isSearching ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    Searching...
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                <div className="p-2 space-y-1">
                  {searchResults.map((result) => (
                    <StockResultCard
                      key={result.symbol}
                      stock={result}
                      onCopy={copyToClipboard}
                      onSelect={handleTickerSelect}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-2">No stocks found</p>
                  <p className="text-xs text-muted-foreground">
                    Try searching with company name or ticker symbol
                  </p>
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium mb-1">💡 Search Tips:</p>
                    <ul className="text-xs text-muted-foreground space-y-0.5">
                      <li>• Try company name: "Hindustan Unilever" → "HINDUNILVR"</li>
                      <li>• Bank names: End with "BANK" (HDFCBANK, ICICIBANK)</li>
                      <li>• Use common abbreviations and complete words</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Popular Stocks */}
          {(!searchQuery || searchQuery.length < 2) && (
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground flex-shrink-0">
                  Popular Indian Stocks ({POPULAR_STOCKS.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {POPULAR_STOCKS.map((stock) => (
                    <div
                      key={stock.symbol}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => handleTickerSelect({ symbol: stock.symbol, name: stock.name, type: 'EQUITY' })}
                    >
                      <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{stock.symbol}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-xs flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(stock.symbol);
                            }}
                          >
                            <Copy className="h-3 w-3 mr-1" />
                            Copy
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{stock.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tips */}
          {(!searchQuery || searchQuery.length < 2) && (
            <div className="flex-shrink-0 p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Tips for Finding Tickers 🔍</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Search by company name (e.g., "India listed company")</li>
                <li>• Use abbreviated names (e.g., "Hindustan Unilever" → "HINDUNILVR")</li>
                <li>• Common patterns: BANK suffix for banks, LTD suffix for companies</li>
                <li>• All tickers are listed on NSE (National Stock Exchange of India)</li>
                <li>• Click the copy button to easily paste ticker symbols</li>
                <li>• The selected ticker will be copied and filled in the form above</li>
              </ul>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
