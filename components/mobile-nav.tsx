"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n/translate";
import { useI18n } from "@/components/i18n-provider";

const navItems: Array<{
  href: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
}> = [
  {
    href: "/dashboard",
    labelKey: "nav.dashboard",
    icon: Home,
  },
  {
    href: "/customers",
    labelKey: "nav.customers",
    icon: Users,
  },
];

type MobileNavProps = {
  className?: string;
};

export function MobileNav({ className }: MobileNavProps) {
  const pathname = usePathname();
  const { t } = useI18n();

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
          const label = t(item.labelKey);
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
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
