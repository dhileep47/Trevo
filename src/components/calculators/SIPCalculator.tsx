"use client";

import { useState } from "react";
import { Calculator, TrendingUp, DollarSign, PieChart, Target, Info } from "lucide-react";
import { AnimatedCard as Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/reactbits/Card";
import { AnimatedInput as Input } from "@/components/reactbits/Input";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@radix-ui/react-separator";
import { useAnimatedCounter, calculateSIP } from "./calculator-utils";

export default function SIPCalculator() {
  const [sipAmount, setSipAmount] = useState([5000]);
  const [years, setYears] = useState([10]);
  const [expectedReturn, setExpectedReturn] = useState([12]);

  const results = calculateSIP(sipAmount[0], years[0], expectedReturn[0]);

  const animatedFutureValue = useAnimatedCounter(results.futureValue);
  const animatedTotalInvested = useAnimatedCounter(results.totalInvested);
  const animatedEarned = useAnimatedCounter(results.earned);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full text-sm font-medium text-purple-800 dark:text-purple-300">
          <Target className="h-4 w-4" />
          Systematic Investment Plan
        </div>
        <h3 className="text-2xl font-bold">Power of Consistent Investing</h3>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover how regular, disciplined investing can transform your financial future.
          See the magic of compounding with systematic investment plans.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Monthly Investment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="number"
              value={sipAmount[0]}
              onChange={(e) => setSipAmount([parseInt(e.target.value) || 0])}
              className="text-2xl font-bold text-center"
              placeholder="₹5000"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Investment Period
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-2xl font-bold text-center mb-2">
              {years[0]} {years[0] === 1 ? 'Year' : 'Years'}
            </div>
            <Slider value={years} onValueChange={setYears} max={30} min={1} step={1} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Expected Annual Return
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-2xl font-bold text-center mb-2">{expectedReturn[0]}%</div>
            <Slider value={expectedReturn} onValueChange={setExpectedReturn} max={20} min={6} step={0.5} />
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-green-700 dark:text-green-400">
              <TrendingUp className="h-4 w-4" />
              Wealth Accumulated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                ₹{animatedFutureValue.toLocaleString('en-IN')}
              </div>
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
                      The projected value of your SIP investment after {years[0]} years, assuming a consistent ₹{sipAmount[0].toLocaleString()} monthly investment
                      at an expected annual return of {expectedReturn[0]}%. This includes both your contributions and compounded returns.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Future value after {years[0]} years
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <DollarSign className="h-4 w-4" />
              Total Invested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                ₹{animatedTotalInvested.toLocaleString('en-IN')}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                    <Info className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Total Invested</h4>
                    <p className="text-sm text-muted-foreground">
                      The total amount of money you would contribute over {years[0]} years through regular monthly investments of ₹{sipAmount[0].toLocaleString()}.
                      This represents your actual cash outlay excluding investment returns or gains.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-purple-700 dark:text-purple-400">
              <Target className="h-4 w-4" />
              Growth from Returns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                ₹{animatedEarned.toLocaleString('en-IN')}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
                    <Info className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Wealth Created</h4>
                    <p className="text-sm text-muted-foreground">
                      The additional returns earned from your investment through compounding interest and market growth.
                      This represents the wealth generated beyond your total invested amount over the {years[0]}-year period.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SIP Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full text-sm font-medium">
              🚀 Wealth Building Insights
            </div>
            <h4 className="text-xl font-semibold">The SIP Advantage</h4>
            <p className="text-sm text-muted-foreground max-w-3xl mx-auto">
              Systematic Investment Plans (SIPs) leverage the power of compounding and rupee-cost averaging to minimize market timing risks.
              Start early, invest regularly, and let compounding work its magic in building your wealth over time.
            </p>
            <div className="grid md:grid-cols-3 gap-4 text-sm mt-6">
              <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <div className="font-semibold text-purple-600 dark:text-purple-400">Rupee-cost Averaging</div>
                <div className="text-xs mt-1">Buy more shares when prices are low</div>
              </div>
              <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <div className="font-semibold text-purple-600 dark:text-purple-400">Compounding Power</div>
                <div className="text-xs mt-1">Earn interest on interest over time</div>
              </div>
              <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <div className="font-semibold text-purple-600 dark:text-purple-400">Discipline</div>
                <div className="text-xs mt-1">Eliminate emotional investment decisions</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
