"use client";

import { usePrefetchLinks } from "@/hooks/use-links";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import styles from "./dashboard-motion.module.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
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

import { WinterHat } from "@/components/shared/winter-hat";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/links", label: "Links", icon: Link2 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({name, email}: {name: string; email?: string}) {
  const queryClient = useQueryClient();
  const prefetchLinks = usePrefetchLinks();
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
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      if (!response.ok) throw new Error("Logout failed");
      queryClient.clear();
      window.location.replace("/login");
    } catch {
      toast.error("Couldn’t sign out. Please try again.");
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-6">
        <Logo href="/dashboard" showHat={false} />
      </div>
      <Separator />
      <Link
        href="/dashboard/links/new"
        aria-current={pathname === "/dashboard/links/new" ? "page" : undefined}
        onClick={() => setMobileOpen(false)}
        className="relative mx-3 mt-6 mb-1 flex h-11 shrink-0 items-center justify-center gap-2 rounded-full glow-btn btn-brand text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 motion-safe:active:scale-[0.98]"
      >
        <WinterHat />
        <Plus aria-hidden="true" className="size-4" />
        Create link
      </Link>
      <ScrollArea className="min-h-0 flex-1 px-3 py-4">
        <nav className={cn(styles.navigation, "space-y-1")}>
          {navItems.map((item) => {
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
                prefetch={true}
                onMouseEnter={item.href === "/dashboard/links" ? prefetchLinks : undefined}
                onFocus={item.href === "/dashboard/links" ? prefetchLinks : undefined}
                onTouchStart={item.href === "/dashboard/links" ? prefetchLinks : undefined}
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
      <div className="shrink-0 space-y-3 p-3">
        <Link href="/dashboard/settings" onClick={() => setMobileOpen(false)}
          className="flex min-w-0 items-center gap-3 rounded-xl p-1 transition-colors hover:bg-accent/60">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-secondary text-sm font-semibold">
            {name.trim().charAt(0).toUpperCase() || "A"}
          </span>
          <span className="min-w-0 text-sm">
            <span className="block truncate font-semibold">{name}</span>
            <span className="block truncate text-xs text-muted-foreground" title={email}>{email}</span>
          </span>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 flex-1 gap-2 rounded-xl" onClick={handleSignOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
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

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-sidebar md:block">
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
