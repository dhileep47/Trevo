// Shared calculation utilities for calculators

// GSAP Animated Counter Hook
import { useState, useEffect, useRef } from "react";
import gsap from "gsap";

export function useAnimatedCounter(endValue: number, duration: number = 1.5) {
  const [displayValue, setDisplayValue] = useState(endValue);
  const animationRef = useRef<GSAPTween | null>(null);

  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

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

// Inflation Calculator Calculations
export function calculateInflationImpact(principal: number, time: number, rate: number) {
  const requiredAmount = principal * Math.pow(1 + rate / 100, time);
  return {
    requiredAmount,
    loss: requiredAmount - principal,
    todaysEquivalent: principal * Math.pow(1 + rate / 100, -time)
  };
}

// SIP Calculator Calculations
export function calculateSIP(monthlyInvestment: number, timeYears: number, annualReturn: number) {
  const monthlyRate = (annualReturn / 100) / 12;
  const totalMonths = timeYears * 12;

  if (monthlyRate === 0) {
    // Simple case with no returns
    const totalInvested = monthlyInvestment * totalMonths;
    return {
      futureValue: totalInvested,
      totalInvested,
      earned: 0
    };
  }

  const futureValue = monthlyInvestment * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate);
  const totalInvested = monthlyInvestment * totalMonths;

  return {
    futureValue,
    totalInvested,
    earned: futureValue - totalInvested
  };
}
