"use client";

import { Navbar } from "@/components/nav/navbar";
import { Sidebar, MobileBottomNav } from "@/components/nav/sidebar";
import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = useAuth();

  // Sync user to Supabase database
  useEffect(() => {
    if (userId) {
      const syncUser = async () => {
        try {
          const response = await fetch('/api/auth/supabase');
          const data = await response.json();
          if (response.ok) {
            console.log('User synced to Supabase:', data.user);
          } else {
            console.error('Failed to sync user:', data.error);
          }
        } catch (error) {
          console.error('Error syncing user:', error);
        }
      };
      syncUser();
    }
  }, [userId]);

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16 min-h-0">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 pb-16 md:pb-6 min-h-0">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
