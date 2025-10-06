"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { TrendingUp, IndianRupee, Users, Target } from "lucide-react";

// Animated Text Component with Typewriter Effect
const TypewriterText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentIndex < text.length) {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [currentIndex, text, delay]);

  return <span>{displayText}</span>;
};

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
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 mb-8 relative overflow-hidden group">
                <div className="w-10 h-10 rounded-full bg-white/20 group-hover:scale-110 transition-transform duration-500" />
                {/* Animated floating rupees */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-2 right-3 w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                  <div className="absolute top-4 right-2 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-bounce delay-300"></div>
                  <div className="absolute top-3 right-4 w-1 h-1 bg-yellow-500 rounded-full animate-bounce delay-700"></div>
                </div>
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

              {/* Animated Background Elements */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-20 h-20 border-2 border-blue-200 dark:border-blue-800 rounded-full animate-spin opacity-20"></div>
                <div className="absolute top-40 right-20 w-16 h-16 bg-purple-200 dark:bg-purple-800 rounded-lg rotate-12 animate-pulse"></div>
                <div className="absolute bottom-40 left-20 w-12 h-12 bg-green-200 dark:bg-green-800 rounded-full animate-bounce"></div>
                <div className="absolute bottom-20 right-10 w-24 h-24 border border-orange-200 dark:border-orange-800 rounded-full animate-pulse opacity-10"></div>

                {/* Floating Charts */}
                <div className="absolute top-32 left-1/4 w-32 h-16 border-2 border-green-300 dark:border-green-700 rounded-lg opacity-20 animate-float-1">
                  <div className="h-full flex items-end justify-between px-2 pb-2">
                    <div className="w-1 bg-green-500 h-2"></div>
                    <div className="w-1 bg-green-500 h-4"></div>
                    <div className="w-1 bg-green-500 h-6"></div>
                    <div className="w-1 bg-green-500 h-3"></div>
                    <div className="w-1 bg-green-500 h-8"></div>
                    <div className="w-1 bg-green-500 h-5"></div>
                  </div>
                </div>

                <div className="hidden sm:block absolute top-60 right-1/4 w-28 h-14 border-2 border-blue-300 dark:border-blue-700 rounded-lg opacity-20 animate-float-2">
                  <div className="h-full flex items-end justify-between px-2 pb-2">
                    <div className="w-1 bg-blue-500 h-3"></div>
                    <div className="w-1 bg-blue-500 h-6"></div>
                    <div className="w-1 bg-blue-500 h-2"></div>
                    <div className="w-1 bg-blue-500 h-8"></div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 justify-center items-center relative z-10">
                <SignInButton mode="modal">
                  <Button
                    size="lg"
                    className="btn-gradient h-14 px-8 text-lg font-semibold rounded-xl hover:scale-105 transition-transform duration-300"
                  >
                    Start Tracking Now
                  </Button>
                </SignInButton>
                <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span>Free to start • No commitment</span>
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
