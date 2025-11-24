"use client";

import { useState } from "react";
import { TrendingUp, Info } from "lucide-react";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@radix-ui/react-separator";
import { useAnimatedCounter, calculateInflationImpact } from "./calculator-utils";

export default function MobileInflationCalculator() {
  const [initialAmount, setInitialAmount] = useState(100000);
  const [years, setYears] = useState(10);
  const [inflationRate, setInflationRate] = useState(6);

  const results = calculateInflationImpact(initialAmount, years, inflationRate);

  const animatedRequired = useAnimatedCounter(results.requiredAmount);
  const animatedTodaysPower = useAnimatedCounter(results.todaysEquivalent);
  const animatedLoss = useAnimatedCounter(results.loss);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 pb-4 border-b">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-sm font-medium text-blue-800 dark:text-blue-300">
          <TrendingUp className="h-4 w-4" />
          Inflation vs Purchasing Power
        </div>
        <p className="text-sm text-muted-foreground">
          See how inflation erodes your purchasing power
        </p>
      </div>

      {/* Inputs Section */}
      <div className="space-y-4">
        <div className="space-y-3">
          <label className="block text-sm font-medium">Current Amount (₹)</label>
          <Input
            type="number"
            value={initialAmount}
            onChange={(e) => setInitialAmount(Number(e.target.value) || 0)}
            className="text-lg text-center font-bold"
            placeholder="100000"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">Years Ahead: {years}</label>
          <Slider
            value={[years]}
            onValueChange={([value]) => setYears(value)}
            max={50}
            min={1}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">Annual Inflation: {inflationRate}%</label>
          <Slider
            value={[inflationRate]}
            onValueChange={([value]) => setInflationRate(value)}
            max={15}
            min={1}
            step={0.5}
            className="w-full"
          />
        </div>
      </div>

      <Separator />

      {/* Results Section */}
      <div className="space-y-4">
        <h4 className="font-semibold text-lg">In {years} Years You Need:</h4>

        {/* Large Main Result */}
        <div className="p-6 bg-green-50 dark:bg-green-950/20 rounded-xl border-2 border-green-200 dark:border-green-800 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="text-3xl font-bold text-green-800 dark:text-green-400">
              ₹{animatedRequired.toLocaleString('en-IN')}
            </span>
            <Popover>
              <PopoverTrigger asChild>
                <button className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors">
                  <Info className="h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <h4 className="font-semibold">Required Amount</h4>
                  <p className="text-sm text-muted-foreground">
                    The amount you'll need in {years} years to buy the same goods and services that ₹{initialAmount.toLocaleString()} can buy today.
                    This accounts for inflation reducing your purchasing power over time.
                  </p>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div className="text-sm text-green-700 dark:text-green-300">
            To maintain buying power of ₹{initialAmount.toLocaleString()}
          </div>
        </div>

        {/* Breakdown Cards */}
        <div className="grid gap-3">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1">
                <span className="text-sm text-orange-700 dark:text-orange-300">Extra Money Needed</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-colors">
                      <Info className="h-3 w-3" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Extra Money Needed</h4>
                      <p className="text-sm text-muted-foreground">
                        The additional amount required due to inflation. This shows how much your money will lose purchasing power over {years} years at {inflationRate}% annual inflation rate.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <span className="text-xl font-bold text-orange-800 dark:text-orange-400">
                ₹{animatedLoss.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
              Due to inflation erosion at {inflationRate}% p.a.
            </p>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1">
                <span className="text-sm text-blue-700 dark:text-blue-300">Historical Equivalent</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                      <Info className="h-3 w-3" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Historical Equivalent</h4>
                      <p className="text-sm text-muted-foreground">
                        What your current amount would have been worth {years} years ago in today's purchasing power. This reverse calculation helps you understand historical value comparison.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <span className="text-xl font-bold text-blue-800 dark:text-blue-400">
                ₹{animatedTodaysPower.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Same purchasing power {years} years ago
            </p>
          </div>
        </div>
      </div>

      {/* Insight */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1 text-sm">
            💡 <span className="font-medium">Key Takeaway</span>
          </div>
          <p className="text-xs text-muted-foreground">
            At {inflationRate}% inflation, your money loses ~{Math.round(inflationRate * 100) / 100}% purchasing power each year!
          </p>
        </div>
      </div>
    </div>
  );
}
