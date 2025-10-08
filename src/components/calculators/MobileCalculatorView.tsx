"use client";

import { useState } from "react";
import { TrendingUp, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import MobileInflationCalculator from "./MobileInflationCalculator";
import MobileSIPCalculator from "./MobileSIPCalculator";

export default function MobileCalculatorView() {
  const [activeCalculator, setActiveCalculator] = useState<'inflation' | 'sip'>('inflation');

  return (
    <div className="space-y-4">
      {/* Calculator Selector */}
      <div className="p-1 bg-muted rounded-lg flex">
        <Button
          variant={activeCalculator === 'inflation' ? 'default' : 'ghost'}
          size="sm"
          className="flex-1"
          onClick={() => setActiveCalculator('inflation')}
        >
          <TrendingUp className="h-4 w-4 mr-2" />
          Inflation
        </Button>
        <Button
          variant={activeCalculator === 'sip' ? 'default' : 'ghost'}
          size="sm"
          className="flex-1"
          onClick={() => setActiveCalculator('sip')}
        >
          <Target className="h-4 w-4 mr-2" />
          SIP
        </Button>
      </div>

      {/* Calculator Content */}
      {activeCalculator === 'inflation' ? <MobileInflationCalculator /> : <MobileSIPCalculator />}
    </div>
  );
}
