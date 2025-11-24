"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Check, Search, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { searchIndianStocks } from "@/lib/stock-price";
import { StockSuggestion } from "@/types";
import { TickerHelper } from "@/components/ticker-helper";

const investmentSchema = z.object({
  ticker: z.string().min(1, "Ticker symbol is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  buyPrice: z.number().min(0.01, "Price must be greater than 0"),
  buyDate: z.string().optional(),
  assetType: z.enum(["STOCK", "MUTUAL_FUND"]).optional(),
});

type InvestmentFormValues = z.infer<typeof investmentSchema>;

interface InvestmentFormProps {
  onSubmit: (data: InvestmentFormValues) => Promise<void>;
  isSubmitting?: boolean;
  trigger?: React.ReactNode;
}

export function InvestmentForm({ onSubmit, isSubmitting = false, trigger }: InvestmentFormProps) {
  const [open, setOpen] = useState(false);
  const [tickerSearchOpen, setTickerSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicker, setSelectedTicker] = useState<StockSuggestion | null>(null);
  const [searchResults, setSearchResults] = useState<StockSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [livePrice, setLivePrice] = useState<number | null>(null);

  const form = useForm<InvestmentFormValues>({
    resolver: zodResolver(investmentSchema),
    defaultValues: {
      ticker: "",
      quantity: 1,
      buyPrice: 0,
      buyDate: new Date().toISOString().split('T')[0],
      assetType: "STOCK",
    },
  });

  const queryClient = useQueryClient();

  // Debounced stock search
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search for stocks when user types (debounced)
  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      setIsSearching(true);
      searchIndianStocks(debouncedQuery)
        .then((results) => {
          setSearchResults(results);
        })
        .catch((error) => {
          console.error("Search error:", error);
          toast.error("Error searching for stocks");
          setSearchResults([]);
        })
        .finally(() => {
          setIsSearching(false);
        });
    } else {
      setSearchResults([]);
    }
  }, [debouncedQuery]);

  // Fetch live price when ticker is selected
  useEffect(() => {
    if (selectedTicker?.symbol && !selectedTicker.symbol.includes("MF")) {
      fetch(`/api/stock-price?symbol=${encodeURIComponent(selectedTicker.symbol)}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Failed to fetch stock price');
          }
          return response.json();
        })
        .then((priceData) => {
          setLivePrice(priceData.price);
          form.setValue("buyPrice", priceData.price); // Set current price as default
        })
        .catch((error) => {
          console.error("Error fetching live price:", error);
          // Don't show error toast - users can just enter price manually
          console.log("Live price not available - user can enter manually");
        });
    }
  }, [selectedTicker, form]);

  const handleTickerSelect = (suggestion: StockSuggestion) => {
    setSelectedTicker(suggestion);
    setSearchQuery(suggestion.symbol); // Just show the ticker symbol
    form.setValue("ticker", suggestion.symbol);
    form.setValue("assetType", "STOCK");
    setTickerSearchOpen(false);
    toast.success(`Selected ${suggestion.name} (${suggestion.symbol})`);
  };

  const handleSubmit = async (data: InvestmentFormValues) => {
    try {
      // Add stock name to the submission data if a ticker was selected
      const submissionData = {
        ...data,
        name: selectedTicker?.name || `${data.ticker} (Unknown Company)`,
      };
      await onSubmit(submissionData);
      setOpen(false);
      form.reset();
      setSelectedTicker(null);
      setSearchQuery("");
      setLivePrice(null);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const formContent = (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid gap-4">
        {/* Ticker Symbol Search */}
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="ticker">Stock Ticker Symbol</Label>
            <TickerHelper onTickerSelected={(ticker, name) => {
              setSearchQuery(`${ticker} - ${name}`);
              form.setValue("ticker", ticker);
              setSelectedTicker({ symbol: ticker, name, type: 'EQUITY' });
            }} />
          </div>
          <div className="relative">
            <Input
              id="ticker"
              placeholder="Search for stocks (e.g., RELIANCE, HDFC, TCS)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (searchQuery.length >= 2 || searchResults.length > 0) {
                  setTickerSearchOpen(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && (isSearching || searchResults.length > 0)) {
                  setTickerSearchOpen(true);
                }
              }}
              className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => setTickerSearchOpen(!tickerSearchOpen)}
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* Ticker Search Dropdown */}
          {tickerSearchOpen && (isSearching || searchResults.length > 0) && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-64 overflow-y-auto">
              {isSearching ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Searching...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="p-2">
                  {searchResults.map((result) => (
                    <div
                      key={result.symbol}
                      className="flex items-center gap-3 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                      onClick={() => handleTickerSelect(result)}
                    >
                      <TrendingUp className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-medium text-sm truncate">{result.symbol}</span>
                        <span className="text-xs text-muted-foreground truncate">{result.name}</span>
                      </div>
                      <Check
                        className={cn(
                          "h-4 w-4 flex-shrink-0",
                          selectedTicker?.symbol === result.symbol ? "text-green-600 opacity-100" : "opacity-0"
                        )}
                      />
                    </div>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-2">No stocks found</p>
                  <p className="text-xs text-muted-foreground">
                    Try searching with company name or ticker symbol
                  </p>
                </div>
              ) : (
                <div className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">Start typing to search for stocks...</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Search by company name or ticker symbol
                  </p>
                </div>
              )}
            </div>
          )}

          {livePrice && selectedTicker && (
            <div className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
              <TrendingUp className="h-3 w-3" />
              Current live price: ₹{livePrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </div>
          )}
        </div>

        {/* Asset Type */}
        <div className="grid gap-2">
          <Label htmlFor="assetType">Asset Type</Label>
          <Select
            onValueChange={(value: "STOCK" | "MUTUAL_FUND") => form.setValue("assetType", value)}
            defaultValue="STOCK"
          >
            <SelectTrigger>
              <SelectValue placeholder="Select asset type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="STOCK">Stock</SelectItem>
              <SelectItem value="MUTUAL_FUND">Mutual Fund</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Quantity */}
        <div className="grid gap-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            type="number"
            min="1"
            placeholder="e.g., 10"
            {...form.register("quantity", { valueAsNumber: true })}
            className={cn(form.formState.errors.quantity && "border-red-500")}
          />
          {form.formState.errors.quantity && (
            <p className="text-sm text-red-500">{form.formState.errors.quantity.message}</p>
          )}
        </div>

        {/* Buy Price */}
        <div className="grid gap-2">
          <Label htmlFor="buyPrice">Buy Price (₹)</Label>
          <Input
            id="buyPrice"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="e.g., 2500.50"
            {...form.register("buyPrice", { valueAsNumber: true })}
            className={cn(form.formState.errors.buyPrice && "border-red-500")}
          />
          {form.formState.errors.buyPrice && (
            <p className="text-sm text-red-500">{form.formState.errors.buyPrice.message}</p>
          )}
        </div>

        {/* Buy Date */}
        <div className="grid gap-2">
          <Label htmlFor="buyDate">Purchase Date</Label>
          <Input
            id="buyDate"
            type="date"
            {...form.register("buyDate")}
            className={cn(form.formState.errors.buyDate && "border-red-500")}
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Adding Investment..." : "Add Investment"}
      </Button>
    </form>
  );

  if (trigger) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Investment</DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return formContent;
}
