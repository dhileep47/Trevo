import { formatDistanceToNow } from "date-fns";
import { ArrowDownRight, ArrowUpRight, Info, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Custom hook for animated counting with GSAP
function useAnimatedCounter(endValue: number, duration: number = 1) {
  const [displayValue, setDisplayValue] = useState(endValue);
  const animationRef = useRef<GSAPTween | null>(null);

  useEffect(() => {
    // Kill previous animation if it exists
    if (animationRef.current) {
      animationRef.current.kill();
    }

    // Create new animation
    const startValue = displayValue;
    const obj = { value: startValue };

    animationRef.current = gsap.to(obj, {
      value: endValue,
      duration: duration,
      ease: "power2.out",
      onUpdate: () => {
        setDisplayValue(Math.round(obj.value * 100) / 100);
      },
      onComplete: () => {
        setDisplayValue(endValue);
      }
    });

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [endValue, duration]);

  return displayValue;
}
import {
  AnimatedCard as Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/reactbits/Card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface StockCardProps {
  id: string;
  ticker: string;
  name: string;
  currentPrice: number;
  previousPrice: number;
  lastUpdated: Date;
  onDelete?: (id: string) => void;
}

export function StockCard({
  id,
  ticker,
  name,
  currentPrice,
  previousPrice,
  lastUpdated,
  onDelete,
}: StockCardProps) {
  const priceChange = currentPrice - previousPrice;
  const percentageChange = (priceChange / previousPrice) * 100;
  const isPositive = priceChange >= 0;

  // Animated counter for premium feel
  const animatedPrice = useAnimatedCounter(currentPrice);
  const animatedChange = useAnimatedCounter(Math.abs(priceChange));
  const animatedPercentage = useAnimatedCounter(Math.abs(percentageChange));

  const handleDeleteConfirm = () => {
    onDelete?.(id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-xl">
          <span>{ticker}</span>
          {onDelete && (
            <div className="flex justify-end">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Trash2 className="h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the recommendation for {ticker}.
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm}>
                      Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
        </CardTitle>
        <CardDescription>{name}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between">
          <div>
            <p className="text-2xl font-bold">₹{animatedPrice.toFixed(2)}</p>
            <p
              className={`flex items-center text-sm ${
                isPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="mr-1 h-4 w-4" />
              ) : (
                <ArrowDownRight className="mr-1 h-4 w-4" />
              )}
              {animatedChange.toFixed(2)} (
              {animatedPercentage.toFixed(2)}%)
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Live Price</p>
            <p className="text-sm">
              {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface MutualFundCardProps {
  id: string;
  ticker: string;
  name: string;
  nav: number;
  lastUpdated: Date;
  onDelete?: (id: string) => void;
}

export function MutualFundCard({
  id,
  ticker,
  name,
  nav,
  lastUpdated,
  onDelete,
}: MutualFundCardProps) {
  const handleDeleteConfirm = () => {
    onDelete?.(id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-xl">
          <span>{ticker}</span>
          {onDelete && (
            <div className="flex justify-end">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Trash2 className="h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the recommendation for {ticker}.
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </CardTitle>
        <CardDescription>{name}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between">
          <div>
            <p className="text-2xl font-bold">₹{nav.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Net Asset Value</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">NAV updated</p>
            <p className="text-sm">
              {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface PortfolioItemCardProps {
  id: string;
  ticker: string;
  name: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  buyDate: Date;
  suggestions?: Array<{
    suggestion: "BUY" | "SELL" | "HOLD";
    message?: string;
    createdAt: string;
  }>;
  onDelete?: (id: string) => void;
}

export function PortfolioItemCard({
  id,
  ticker,
  name,
  quantity,
  buyPrice,
  currentPrice,
  suggestions,
  onDelete,
}: PortfolioItemCardProps) {
  const totalValue = currentPrice * quantity;
  const totalCost = buyPrice * quantity;
  const totalGain = totalValue - totalCost;
  const percentageGain = (totalGain / totalCost) * 100;
  const isPositive = totalGain >= 0;
  const latestSuggestion = suggestions?.[0];

  // Animated counters for premium feel in portfolio cards
  const animatedTotalValue = useAnimatedCounter(totalValue);
  const animatedTotalGain = useAnimatedCounter(Math.abs(totalGain));
  const animatedPercentage = useAnimatedCounter(Math.abs(percentageGain));
  const animatedAvgBuyPrice = useAnimatedCounter(buyPrice);

  const getSuggestionBg = (suggestion: string) => {
    switch (suggestion) {
      case "BUY":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "SELL":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
    }
  };

  const handleDeleteConfirm = () => {
    onDelete?.(id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-xl">
          <div>
            <span>{ticker}</span>
          </div>
          <div className="flex items-center space-x-4">
            {latestSuggestion && (
              <div className="flex items-center space-x-1">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getSuggestionBg(
                    latestSuggestion.suggestion
                  )}`}
                >
                  {latestSuggestion.suggestion}
                </span>
                {latestSuggestion.message && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Info className="h-3 w-3 text-muted-foreground cursor-pointer" />
                    </PopoverTrigger>
                    <PopoverContent side="top">
                      <p className="text-sm">{latestSuggestion.message}</p>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            )}
            {onDelete && (
              <div className="flex justify-end">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Trash2 className="h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" />
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the investment for {ticker}
                        . This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteConfirm}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        </CardTitle>
        <CardDescription>{name}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Value</p>
              <p className="text-xl font-bold">₹{animatedTotalValue.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Quantity</p>
              <p className="text-xl">{quantity}</p>
            </div>
          </div>
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Gain/Loss</p>
              <p
                className={`flex items-center text-lg ${
                  isPositive ? "text-green-600" : "text-red-600"
                }`}
              >
                {isPositive ? (
                  <ArrowUpRight className="mr-1 h-4 w-4" />
                ) : (
                  <ArrowDownRight className="mr-1 h-4 w-4" />
                )}
                ₹{animatedTotalGain.toFixed(2)} (
                {animatedPercentage.toFixed(2)}%)
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Avg. Buy Price</p>
              <p className="text-lg">₹{animatedAvgBuyPrice.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
