"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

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

              <div className="space-y-6">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  Smart Portfolio
                  <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Tracking
                  </span>
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
                  Monitor your investments in real-time, get AI-powered recommendations,
                  and optimize your portfolio performance with our advanced analytics.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <SignInButton mode="modal">
                  <Button size="lg" className="btn-gradient h-14 px-8 text-lg font-semibold rounded-xl">
                    Start Tracking Now
                  </Button>
                </SignInButton>
                <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                  <span>Free to start • No credit card required</span>
                </div>
              </div>

              {/* Feature highlights */}
              <div className="grid md:grid-cols-3 gap-8 mt-16">
                <div className="glass-card rounded-2xl p-6 text-left">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4">
                    <div className="w-6 h-6 rounded-full bg-white/20" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Real-time Tracking
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Monitor your investments with live price updates and instant notifications.
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-6 text-left">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-4">
                    <div className="w-6 h-6 rounded-full bg-white/20" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    AI Recommendations
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Get intelligent investment suggestions based on market analysis and your goals.
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-6 text-left">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4">
                    <div className="w-6 h-6 rounded-full bg-white/20" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Advanced Analytics
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Deep insights into your portfolio performance with detailed charts and reports.
                  </p>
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
