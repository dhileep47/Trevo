"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator } from "lucide-react";
import { AnimatedCard as Card, CardContent } from "@/components/reactbits/Card";
import MobileCalculatorView from "@/components/calculators/MobileCalculatorView";
import InflationCalculator from "@/components/calculators/InflationCalculator";
import SIPCalculator from "@/components/calculators/SIPCalculator";

export default function CalculatorsPage() {
  return (
    <div className="space-y-8">
      {/* SaaS-Style Header */}
      <div className="relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
                <Calculator className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Financial Calculators</h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span>Plan your financial future with precision</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-First Calculator View */}
      <div className="md:hidden">
        <MobileCalculatorView />
      </div>

      {/* Desktop Tabbed Calculator View */}
      <div className="hidden md:block">
        <Card>
          <CardContent className="p-6">
            <Tabs defaultValue="inflation" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="inflation" className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  <span>Inflation Calculator</span>
                </TabsTrigger>
                <TabsTrigger value="sip" className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  <span>SIP Calculator</span>
                </TabsTrigger>
              </TabsList>

              <div className="mt-6">
                <TabsContent value="inflation">
                  <InflationCalculator />
                </TabsContent>

                <TabsContent value="sip">
                  <SIPCalculator />
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
