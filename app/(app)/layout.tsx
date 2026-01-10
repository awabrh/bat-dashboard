import Link from "next/link";
import { Suspense } from "react";
import { BatLogo } from "@/components/bat-logo";
import { AppNav } from "@/components/app-nav";
import { MobileNav } from "@/components/mobile-nav";
import { LogoutButton } from "@/components/logout-button";
import { requireUser } from "@/lib/supabase/auth";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getI18n } from "@/lib/i18n/server";

type AppLayoutProps = {
  children: React.ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AppLayoutShell>{children}</AppLayoutShell>
    </Suspense>
  );
}

async function AppLayoutShell({ children }: AppLayoutProps) {
  const { user } = await requireUser();
  const { t } = await getI18n();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <BatLogo />
            <div className="leading-tight">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                {t("brand.programName")}
              </p>
            </div>
          </Link>
          <AppNav className="hidden md:flex" />
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs sm:block">
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {t("common.signedIn")}
              </p>
              <p className="font-semibold">{user.email}</p>
            </div>
            <LocaleSwitcher />
            <LogoutButton size="sm" variant="ghost" />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-24">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
