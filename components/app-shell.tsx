"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FilePlus2, FolderOpen, Home, Settings } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/letters",
    label: "Open File",
    icon: FolderOpen,
    isActive: (pathname: string) =>
      pathname === "/letters" ||
      (pathname.startsWith("/letters/") && pathname !== "/letters/new") ||
      pathname.startsWith("/exports"),
  },
  {
    href: "/letters/new",
    label: "Create New",
    icon: FilePlus2,
    isActive: (pathname: string) => pathname === "/letters/new",
  },
  {
    href: "/settings/connectivity",
    label: "Settings",
    icon: Settings,
    isActive: (pathname: string) => pathname.startsWith("/settings"),
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-20 border-r bg-background/95 px-3 py-5 backdrop-blur md:flex md:flex-col md:items-center">
          <Link
            href="/"
            className="mb-8 flex size-11 items-center justify-center rounded-lg border bg-card font-serif text-lg shadow-sm"
            aria-label="OpenLOS home"
          >
            OL
          </Link>
          <nav className="flex flex-1 flex-col items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.isActive(pathname);
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Button
                      asChild
                      variant={active ? "secondary" : "ghost"}
                      size="icon"
                      className={cn("rounded-lg", active && "border border-border")}
                    >
                      <Link href={item.href} aria-label={item.label}>
                        <Icon />
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            })}
          </nav>
        </aside>

        <div className="border-b bg-background/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center justify-between">
            <Link href="/" className="font-serif text-lg">
              OpenLOS
            </Link>
            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.isActive(pathname);
                return (
                  <Button
                    asChild
                    variant={active ? "secondary" : "ghost"}
                    size="icon"
                    key={item.href}
                  >
                    <Link href={item.href} aria-label={item.label}>
                      <Icon />
                    </Link>
                  </Button>
                );
              })}
            </nav>
          </div>
        </div>

        <main className="md:pl-20">{children}</main>
      </div>
    </TooltipProvider>
  );
}
