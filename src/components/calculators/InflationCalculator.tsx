"use client";

import { useState } from "react";
import { Calculator, TrendingUp, DollarSign, PieChart, Target, Info } from "lucide-react";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/reactbits/Card";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@radix-ui/react-separator";
import { useAnimatedCounter, calculateInflationImpact } from "./calculator-utils";

export default function InflationCalculator() {
  const [initialAmount, setInitialAmount] = useState([100000]);
  const [years, setYears] = useState([10]);
  const [inflationRate, setInflationRate] = useState([6]);

  const results = calculateInflationImpact(initialAmount[0], years[0], inflationRate[0]);

  const animatedRequired = useAnimatedCounter(results.requiredAmount);
  const animatedTodaysPower = useAnimatedCounter(results.todaysEquivalent);
  const animatedLoss = useAnimatedCounter(results.loss);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-sm font-medium text-blue-800 dark:text-blue-300">
          <TrendingUp className="h-4 w-4" />
          Inflation Impact Calculator
        </div>
        <h3 className="text-2xl font-bold">What's Inflation Really Costing You?</h3>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover how inflation quietly erodes your purchasing power over time.
          Enter your values below to see the real impact.
        </p>
      </div>

      {/* Premium Central Glowing Gradient Effect */}
      <div className="relative p-16">
        {/* Subtle radial gradient background - visible glow effect */}
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: 'radial-gradient(circle at center, rgba(31, 41, 55, 0.12) 0%, rgba(31, 41, 55, 0.06) 30%, rgba(31, 41, 55, 0.02) 60%, transparent 100%)',
            filter: 'blur(1px)'
          }}
        />
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: 'radial-gradient(circle at center, rgba(55, 65, 81, 0.08) 0%, rgba(55, 65, 81, 0.04) 40%, rgba(55, 65, 81, 0.01) 70%, transparent 100%)',
            filter: 'blur(0.5px)'
          }}
        />

        {/* Card grid with premium positioning */}
        <div className="relative z-10 grid md:grid-cols-3 gap-8">
          <Card className="bg-black/50 border-gray-800/50 shadow-lg backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Initial Amount
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="number"
                value={initialAmount[0]}
                onChange={(e) => setInitialAmount([parseInt(e.target.value) || 0])}
                className="text-2xl font-bold text-center bg-gray-900/50 border-gray-700/50"
                placeholder="₹0"
              />
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-gray-800/50 shadow-lg backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Time Horizon
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-2xl font-bold text-center mb-2">
                {years[0]} {years[0] === 1 ? 'Year' : 'Years'}
              </div>
              <Slider value={years} onValueChange={setYears} max={50} min={1} step={1} />
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-gray-800/50 shadow-lg backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Inflation Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-2xl font-bold text-center mb-2">{inflationRate[0]}%</div>
              <Slider value={inflationRate} onValueChange={setInflationRate} max={15} min={1} step={0.5} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-green-700 dark:text-green-400">
              <Target className="h-4 w-4" />
              Required in {years[0]} Years
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                ₹{animatedRequired.toLocaleString('en-IN')}
              </div>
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
                      The amount you'll need in {years[0]} years to buy the same goods and services that ₹{initialAmount[0].toLocaleString()} can buy today.
                      This accounts for inflation reducing your purchasing power over time.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              To buy what ₹{initialAmount[0].toLocaleString()} buys today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-orange-700 dark:text-orange-400">
              <TrendingUp className="h-4 w-4" />
              Inflation Erosion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                ₹{animatedLoss.toLocaleString('en-IN')}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-colors">
                    <Info className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Inflation Erosion</h4>
                    <p className="text-sm text-muted-foreground">
                      The loss in purchasing power due to inflation. This represents how much additional money you'll need
                      despite inflation making {inflationRate} less valuable over {years[0]} years.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <Info className="h-4 w-4" />
              Today's Equivalent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                ₹{animatedTodaysPower.toLocaleString('en-IN')}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                    <Info className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Today's Equivalent</h4>
                    <p className="text-sm text-muted-foreground">
                      What your current ₹{initialAmount[0].toLocaleString()} would have been worth {years[0]} years ago in today's purchasing power.
                      This reverse calculation shows the historical value comparison.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Educational Insight */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-sm font-medium">
              💡 Financial Wisdom
            </div>
            <h4 className="text-xl font-semibold">The Silent Wealth Destroyer</h4>
            <p className="text-sm text-muted-foreground max-w-3xl mx-auto">
              Without accounting for inflation, you're not just preserving your wealth—you're ensuring it grows faster than inflation erodes purchasing power.
              Consider conservative inflation rates around 6-8% annually when planning your investment strategy.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
