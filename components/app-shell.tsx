"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  FilePenLine,
  FileText,
  Home,
  Info,
  MailPlus,
  PackageOpen,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/letters", label: "Letters", icon: FileText },
  { href: "/letters/new", label: "Draft", icon: FilePenLine },
  {
    href: "/letters/letter_gregory_support/versions/version_gregory_support_v1",
    label: "Frozen",
    icon: Archive,
  },
  {
    href: "/letters/letter_gregory_support/versions/version_gregory_support_v1/signers",
    label: "Requests",
    icon: MailPlus,
  },
  { href: "/exports/version_gregory_support_v1", label: "Exports", icon: PackageOpen },
  { href: "/about", label: "About", icon: Info },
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
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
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
              {navItems.slice(0, 5).map((item) => {
                const Icon = item.icon;
                return (
                  <Button asChild variant="ghost" size="icon" key={item.href}>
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
