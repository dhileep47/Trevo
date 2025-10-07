"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";



// Staggered Text Animation Component
const StaggeredText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const words = text.split(' ');
  const [visibleWords, setVisibleWords] = useState<Set<number>>(new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      words.forEach((_, index) => {
        setTimeout(() => {
          setVisibleWords(prev => new Set([...prev, index]));
        }, index * 80); // Faster reveal speed
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [text, words.length, delay]);

  return (
    <span>
      {words.map((word, index) => (
        <span
          key={index}
          className={`inline-block mr-1 transition-all duration-300 ${
            visibleWords.has(index)
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2'
          }`}
          style={{ transitionDelay: `${index * 50}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
};

export default function Home() {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  // Auto-redirect signed-in users to dashboard
  useEffect(() => {
    if (isSignedIn) {
      router.push("/dashboard");
    }
  }, [isSignedIn, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700/25 bg-[size:60px_60px]" />

      <div className="relative min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-4xl w-full text-center space-y-12">
          <SignedOut>
            {/* SaaS-Style Hero Section */}
            <div className="space-y-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 mb-8">
                <div className="w-10 h-10 rounded-full bg-white/20" />
              </div>

              <div className="space-y-8">
                <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  <span className="block text-gradient-sweep font-black text-morph text-float hero-shadow">
                    Trevo
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
                  <StaggeredText
                    text="Your smart companion for Indian stock market investments. Track portfolios, analyze performance, and grow your wealth with precision tools."
                    delay={800}
                  />
                </p>
              </div>



              {/* CTA Buttons - Mobile First Design */}
              <div className="flex flex-col gap-4 justify-center items-center relative z-10">
                <a href="/sign-up" className="w-full max-w-sm">
                  <Button
                    size="lg"
                    className="btn-gradient h-14 px-8 text-lg font-semibold rounded-xl hover:scale-105 transition-transform duration-300 w-full"
                  >
                    Start Investing Now
                  </Button>
                </a>

                <div className="flex flex-col gap-2 items-center">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Already have an account?</span>
                  <a href="/sign-in" className="w-full max-w-sm">
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-12 px-8 text-base font-medium rounded-lg border-2 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors w-full"
                    >
                      Sign In
                    </Button>
                  </a>
                </div>
              </div>

              <div className="text-center relative z-10">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span>Free forever • No commissions • Real-time data</span>
                </div>
              </div>
            </div>
          </SignedOut>

          {/* SignedIn component won't render due to the redirect */}
          {isSignedIn && (
            <div className="glass-card rounded-3xl p-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto">
                <div className="w-8 h-8 rounded-full bg-white/20" />
              </div>
              <div>
                <p className="text-gray-900 dark:text-white text-lg font-medium">
                  Redirecting to your dashboard...
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Setting up your personalized experience
                </p>
              </div>
              <UserButton afterSignOutUrl="/" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
