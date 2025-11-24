"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LineChart, Users, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedButton as Button } from "@/components/reactbits/Button";
import { useIsAdmin } from "@/hooks/use-role";
import { motion } from "framer-motion";

interface Route {
  icon: React.ElementType;
  href: string;
  label: string;
  adminOnly?: boolean;
}

export function Sidebar() {
  const pathname = usePathname();
  const { isAdmin } = useIsAdmin();

  const routes: Route[] = [
    { icon: LayoutDashboard, href: "/dashboard", label: "Dashboard" },
    { icon: LineChart, href: "/portfolio", label: "Invest" },
    { icon: Calculator, href: "/calculators", label: "Calculators" },
    { icon: Users, href: "/admin", label: "Admin", adminOnly: true },
    // { icon: Settings, href: "/settings", label: "Settings" },
  ];

  const filteredRoutes = routes.filter((r) => !r.adminOnly || isAdmin);

  return (
    <div className="hidden md:flex flex-col border-r bg-sidebar shadow-sm w-16">
      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-2">
        {filteredRoutes.map((route) => {
          const Icon = route.icon;
          const isActive = pathname === route.href;

          return (
            <Link key={route.href} href={route.href}>
              <Button
                variant="ghost"
                className={cn(
                  "group relative w-full h-12 sidebar-button p-0",
                  isActive
                    ? "bg-sidebar-primary/10 text-sidebar-primary sidebar-active"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="flex items-center justify-center w-full h-full"
                >
                  <Icon className="h-5 w-5" />
                </motion.div>

                {/* Tooltip */}
                <div className="absolute left-full ml-3 px-2 py-1 bg-popover text-popover-foreground text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-lg border">
                  {route.label}
                </div>
              </Button>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { isAdmin } = useIsAdmin();

  const routes: Route[] = [
    { icon: LayoutDashboard, href: "/dashboard", label: "Dashboard" },
    { icon: LineChart, href: "/portfolio", label: "Invest" },
    { icon: Calculator, href: "/calculators", label: "Calculators" },
    { icon: Users, href: "/admin", label: "Admin", adminOnly: true },
    // { icon: Settings, href: "/settings", label: "Settings" },
  ];

  const filteredRoutes = routes.filter((r) => !r.adminOnly || isAdmin);

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t shadow-sm z-50">
      <nav className="flex items-center justify-around px-2 py-2">
        {filteredRoutes.map((route) => {
          const Icon = route.icon;
          const isActive = pathname === route.href;

          return (
            <Link key={route.href} href={route.href} className="flex-1">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "flex flex-col h-12 w-full gap-1 px-1 py-1",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs">{route.label}</span>
              </Button>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
