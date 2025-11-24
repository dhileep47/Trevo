"use client";

import { useState } from "react";
import { Target, Info } from "lucide-react";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@radix-ui/react-separator";
import { useAnimatedCounter, calculateSIP } from "./calculator-utils";

export default function MobileSIPCalculator() {
  const [sipAmount, setSipAmount] = useState(5000);
  const [years, setYears] = useState(10);
  const [expectedReturn, setExpectedReturn] = useState(12);

  const results = calculateSIP(sipAmount, years, expectedReturn);

  const animatedFutureValue = useAnimatedCounter(results.futureValue);
  const animatedTotalInvested = useAnimatedCounter(results.totalInvested);
  const animatedEarned = useAnimatedCounter(results.earned);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 pb-4 border-b">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full text-sm font-medium text-purple-800 dark:text-purple-300">
          <Target className="h-4 w-4" />
          Wealth Compound Builder
        </div>
        <p className="text-sm text-muted-foreground">
          See the power of regular investments
        </p>
      </div>

      {/* Inputs Section */}
      <div className="space-y-4">
        <div className="space-y-3">
          <label className="block text-sm font-medium">Monthly Investment (₹)</label>
          <Input
            type="number"
            value={sipAmount}
            onChange={(e) => setSipAmount(Number(e.target.value) || 0)}
            className="text-lg text-center font-bold"
            placeholder="5000"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">Investment Years: {years}</label>
          <Slider
            value={[years]}
            onValueChange={([value]) => setYears(value)}
            max={30}
            min={1}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">Annual Return: {expectedReturn}%</label>
          <Slider
            value={[expectedReturn]}
            onValueChange={([value]) => setExpectedReturn(value)}
            max={20}
            min={6}
            step={0.5}
            className="w-full"
          />
        </div>
      </div>

      <Separator />

      {/* Results Section */}
      <div className="space-y-4">
        <h4 className="font-semibold text-lg">Your Wealth Projection:</h4>

        {/* Main Result */}
        <div className="p-6 bg-green-50 dark:bg-green-950/20 rounded-xl border-2 border-green-200 dark:border-green-800 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="text-3xl font-bold text-green-800 dark:text-green-400">
              ₹{animatedFutureValue.toLocaleString('en-IN')}
            </span>
            <Popover>
              <PopoverTrigger asChild>
                <button className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors">
                  <Info className="h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <h4 className="font-semibold">Future Value</h4>
                  <p className="text-sm text-muted-foreground">
                    The projected value of your SIP investment after {years} years, assuming a consistent ₹{sipAmount.toLocaleString()} monthly investment
                    at an expected annual return of {expectedReturn}%. This includes both your contributions and compounded returns.
                  </p>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div className="text-sm text-green-700 dark:text-green-300">
            Portfolio value in {years} years
          </div>
        </div>

        {/* Breakdown */}
        <div className="grid gap-3">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1">
                <span className="text-sm text-blue-700 dark:text-blue-300">Your Investment</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                      <Info className="h-3 w-3" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Total Invested</h4>
                      <p className="text-sm text-muted-foreground">
                        The total amount of money you would contribute over {years} years through regular monthly investments.
                        This represents your actual cash outlay excluding investment returns.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <span className="text-xl font-bold text-blue-800 dark:text-blue-400">
                ₹{animatedTotalInvested.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              {sipAmount.toLocaleString()} × {years * 12} payments
            </p>
          </div>

          <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1">
                <span className="text-sm text-purple-700 dark:text-purple-300">Returns Earned</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
                      <Info className="h-3 w-3" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Wealth Created</h4>
                      <p className="text-sm text-muted-foreground">
                        The additional returns earned from your investment through compounding interest and market growth.
                        This represents the wealth generated beyond your total invested amount over the {years}-year period.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <span className="text-xl font-bold text-purple-800 dark:text-purple-400">
                ₹{animatedEarned.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
              Power of compounding at {expectedReturn}% growth
            </p>
          </div>
        </div>
      </div>

      {/* SIP Benefits */}
      <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1 text-sm">
            🚀 <span className="font-medium">Why SIP Works</span>
          </div>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Reduces market timing risk</li>
            <li>• Builds disciplined investing habits</li>
            <li>• Benefits from rupee-cost averaging</li>
            <li>• Harness the power of compounding</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
