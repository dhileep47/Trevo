"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, SignedOut, UserButton } from "@clerk/nextjs";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { GradientText, FadeIn, SlideUp } from "@/components/reactbits/TextAnimations";
import { GridBackground, Spotlight } from "@/components/reactbits/Backgrounds";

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
    <GridBackground>
      <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />
      <div className="relative min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-4xl w-full text-center space-y-12 relative z-10">
          <SignedOut>
            {/* SaaS-Style Hero Section */}
            <div className="space-y-8">
              <FadeIn delay={0.2}>
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 mb-8">
                  <div className="w-10 h-10 rounded-full bg-white/20" />
                </div>
              </FadeIn>

              <div className="space-y-8">
                <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  <FadeIn delay={0.3}>
                    <GradientText className="font-black hero-shadow">
                      Trevo
                    </GradientText>
                  </FadeIn>
                </h1>
                <FadeIn delay={0.5}>
                  <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    Your smart companion for Indian stock market investments. Track portfolios, analyze performance, and grow your wealth with precision tools.
                  </p>
                </FadeIn>
              </div>

              {/* CTA Buttons - Mobile First Design */}
              <SlideUp delay={0.7}>
                <div className="flex flex-col gap-4 justify-center items-center relative z-10">
                  <a href="/sign-up" className="w-full max-w-sm">
                    <Button
                      size="lg"
                      className="w-full h-14 text-lg"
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
                        className="w-full h-12 text-base"
                      >
                        Sign In
                      </Button>
                    </a>
                  </div>
                </div>
              </SlideUp>

              <FadeIn delay={0.9}>
                <div className="text-center relative z-10 mt-4">
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span>Free forever • No commissions • Real-time data</span>
                  </div>
                </div>
              </FadeIn>
            </div>
          </SignedOut>

          {/* SignedIn component won't render due to the redirect */}
          {isSignedIn && (
            <FadeIn>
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
            </FadeIn>
          )}
        </div>
      </div>
    </GridBackground>
  );
}
