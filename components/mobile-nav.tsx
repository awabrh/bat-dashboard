"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    labelAr: "لوحة التحكم",
    icon: Home,
  },
  {
    href: "/customers",
    label: "Customers",
    labelAr: "العملاء",
    icon: Users,
  },
];

type MobileNavProps = {
  className?: string;
};

export function MobileNav({ className }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "fixed bottom-4 left-0 right-0 z-40 mx-auto w-[min(520px,92vw)] rounded-3xl border bg-background/80 px-4 py-3 shadow-lg backdrop-blur md:hidden",
        className,
      )}
    >
      <nav className="flex items-center justify-between">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs transition",
                isActive
                  ? "bg-primary/10 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                {item.label}
              </span>
              <span className="text-[11px]" dir="rtl" lang="ar">
                {item.labelAr}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
