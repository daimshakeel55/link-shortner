"use client";

import styles from "./dashboard-motion.module.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  ChevronLeft,
  Wallet,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

function WinterHat() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = new Date();
      const month = now.getMonth();
      setVisible(month === 11 || month < 2);
      const midnight = new Date(now.getFullYear(), month, now.getDate() + 1);
      timer = window.setTimeout(sync, midnight.getTime() - now.getTime() + 100);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!visible) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 40 36"
      className="pointer-events-none absolute -top-5 left-1 h-8 w-9 -rotate-[16deg]">
      <path fill="#dc303b" d="M3 26C7 13 16 3 25 4c6 0 9 6 10 14l-5 1-6-7c-3 3-1 9 1 14Z" />
      <path fill="#a9192d" d="M25 4q8 2 10 14l-5 1-6-7-3 4q0-8 4-12" />
      <rect x="1" y="23" width="27" height="9" rx="4.5" fill="#f8fafc" />
      <circle cx="34" cy="19" r="5" fill="#f8fafc" />
    </svg>
  );
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/links", label: "Links", icon: Link2 },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/earnings", label: "Earnings", icon: Wallet, ownerOnly: true },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({ showEarnings }: { showEarnings: boolean }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      await fetch("/api/demo/login", { method: "DELETE" });
    } catch {
      // ignore
    }
    window.location.href = "/login";
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-6">
        <Logo href="/dashboard" />
      </div>
      <Separator />
      <Link
        href="/dashboard/links/new"
        aria-current={pathname === "/dashboard/links/new" ? "page" : undefined}
        onClick={() => setMobileOpen(false)}
        className="relative mx-3 mt-6 mb-1 flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 motion-safe:transition motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]"
      >
        <WinterHat />
        <Plus aria-hidden="true" className="size-4" />
        Create link
      </Link>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className={cn(styles.navigation, "space-y-1")}>
          {navItems.filter(item => !item.ownerOnly || showEarnings).map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : item.href === "/dashboard/links"
                  ? pathname === "/dashboard/links" ||
                    (pathname.startsWith("/dashboard/links/") &&
                      !pathname.startsWith("/dashboard/links/new"))
                  : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  styles.navItem,
                  "smooth-hover flex items-center gap-3 rounded-xl px-3 py-3 text-[15px]",
                  isActive
                    ? "nav-glow-active font-medium text-primary"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
      <Separator />
      <div className="p-3">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={handleSignOut}
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="size-5" />
      </Button>

      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar md:block">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 90, damping: 22, mass: 0.9 }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-sidebar md:hidden"
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4"
                onClick={() => setMobileOpen(false)}
              >
                <X className="size-5" />
              </Button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function DashboardHeader({
  title,
  description,
  backHref,
  children,
}: {
  title: string;
  description?: string;
  backHref?: string;
  children?: React.ReactNode;
}) {
  return (
    <div data-enter="" className="flex flex-col gap-4 border-b border-border px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8 md:py-7 xl:px-10">
      <div className="min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            Back
          </Link>
        )}
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
        {description && (
          <p className="mt-1.5 text-[15px] text-muted-foreground">{description}</p>
        )}
      </div>
      {children && (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-3 md:w-auto">
          {children}
        </div>
      )}
    </div>
  );
}
