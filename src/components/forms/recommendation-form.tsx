"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Search, X } from "lucide-react";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TickerHelper } from "@/components/ticker-helper";
import { searchIndianStocks } from "@/lib/stock-price";
import { StockSuggestion } from "@/types";
import { toast } from "sonner";
import { Check, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";



const formSchema = z.object({
  ticker: z.string().min(1, "Ticker symbol is required"),
  name: z.string().min(1, "Name is required"),
  assetType: z.string().refine(
    (val) => val === "STOCK" || val === "MUTUAL_FUND",
    { message: "Asset type is required" }
  ),
  recommendedPrice: z.number().min(0.01, "Price must be greater than 0"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface RecommendationFormProps {
  onSubmit: (data: FormValues) => Promise<void>;
}

export function RecommendationForm({ onSubmit }: RecommendationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickerSearchOpen, setTickerSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicker, setSelectedTicker] = useState<StockSuggestion | null>(null);
  const [searchResults, setSearchResults] = useState<StockSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ticker: "",
      name: "",
      assetType: "STOCK",
      recommendedPrice: 0,
      notes: "",
    },
  });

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

  const handleTickerSelect = async (suggestion: StockSuggestion) => {
    setSelectedTicker(suggestion);
    setSearchQuery(suggestion.symbol); // Just show the ticker symbol
    form.setValue("ticker", suggestion.symbol);
    form.setValue("name", suggestion.name);
    form.setValue("assetType", suggestion.type === 'EQUITY' ? 'STOCK' : 'MUTUAL_FUND');
    setTickerSearchOpen(false);

    // Fetch current price and auto-fill recommended price
    try {
      const response = await fetch(`/api/stock-price?symbol=${encodeURIComponent(suggestion.symbol)}`);
      if (response.ok) {
        const priceData = await response.json();
        form.setValue("recommendedPrice", priceData.price || 0);
        toast.success(`Selected ${suggestion.name} with current price ₹${priceData.price.toLocaleString('en-IN')}`);
      } else {
        toast.success(`Selected ${suggestion.name} (${suggestion.symbol}) - please set recommended price`);
      }
    } catch (error) {
      console.error("Failed to fetch current price for recommendation:", error);
      toast.success(`Selected ${suggestion.name} (${suggestion.symbol}) - please set recommended price`);
    }
  };

  const handleSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      // Add selected stock name if available
      const submissionData = {
        ...data,
        name: selectedTicker?.name || data.name,
      };
      await onSubmit(submissionData);
      setSearchQuery("");
      setSelectedTicker(null);
      setSearchResults([]);
      setTickerSearchOpen(false);
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid gap-4">
        {/* Ticker Symbol Search */}
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="ticker" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Stock Ticker Symbol
            </label>
            <TickerHelper onTickerSelected={async (ticker, name) => {
              setSearchQuery(`${ticker} - ${name}`);
              form.setValue("ticker", ticker);
              form.setValue("name", name);
              setSelectedTicker({ symbol: ticker, name, type: 'EQUITY' });

              // Fetch current price and auto-fill recommended price
              try {
                const response = await fetch(`/api/stock-price?symbol=${encodeURIComponent(ticker)}`);
                if (response.ok) {
                  const priceData = await response.json();
                  form.setValue("recommendedPrice", priceData.price || 0);
                  toast.success(`Selected ${name} with current price ₹${priceData.price.toLocaleString('en-IN')}`);
                } else {
                  toast.success(`Selected ${name} (${ticker}) - please set recommended price`);
                }
              } catch (error) {
                console.error("Failed to fetch current price for recommendation:", error);
                toast.success(`Selected ${name} (${ticker}) - please set recommended price`);
              }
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
              className="pl-10 pr-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            {searchQuery && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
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

          {selectedTicker && (
            <div className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
              <TrendingUp className="h-3 w-3" />
              Selected: {selectedTicker.name} ({selectedTicker.symbol})
            </div>
          )}
        </div>

        {/* Name Field */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input placeholder="Reliance Industries Limited" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Asset Type */}
        <FormField
          control={form.control}
          name="assetType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Asset Type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select asset type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="STOCK">Stock</SelectItem>
                  <SelectItem value="MUTUAL_FUND">Mutual Fund</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Recommended Price */}
        <FormField
          control={form.control}
          name="recommendedPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recommended Price (₹)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g., 2500.50"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Input placeholder="Optional notes about this recommendation" {...field} />
              </FormControl>
            </FormItem>
          )}
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? "Adding Recommendation..." : "Add Recommendation"}
      </Button>
      </form>
    </Form>
  );
}
