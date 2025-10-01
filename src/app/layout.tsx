import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Providers } from "./providers";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Trevo - Track + Invest + Grow",
  description: "Track your investments in real-time, get expert recommendations, and grow your wealth with intelligent portfolio insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <ClerkProvider>
        <body
          className={`${poppins.variable} antialiased`}
        >
          <Providers>
            {children}
            <Sonner />
          </Providers>
        </body>
      </ClerkProvider>
    </html>
  );
}
