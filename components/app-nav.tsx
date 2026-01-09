"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    labelAr: "لوحة التحكم",
  },
  {
    href: "/customers",
    label: "Customers",
    labelAr: "العملاء",
  },
];

type AppNavProps = {
  className?: string;
};

export function AppNav({ className }: AppNavProps) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex items-center gap-3", className)}>
      {navItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition",
              isActive
                ? "border-primary bg-primary/10 text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            <span className="block text-[11px]">{item.label}</span>
            <span
              className="block text-[11px] font-medium normal-case tracking-normal"
              dir="rtl"
              lang="ar"
            >
              {item.labelAr}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
