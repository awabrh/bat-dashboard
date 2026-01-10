import Link from "next/link";
import { Suspense } from "react";
import { AuthButton } from "@/components/auth-button";
import { BatLogo } from "@/components/bat-logo";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getI18n } from "@/lib/i18n/server";
import { formatNumber } from "@/lib/format";

const highlights = [
  {
    titleKey: "home.highlights.dailyVisits.title",
    descriptionKey: "home.highlights.dailyVisits.description",
  },
  {
    titleKey: "home.highlights.monthlyTargets.title",
    descriptionKey: "home.highlights.monthlyTargets.description",
  },
  {
    titleKey: "home.highlights.auditSafe.title",
    descriptionKey: "home.highlights.auditSafe.description",
  },
] as const;

const sampleCustomers = [
  { name: "Al Waha Market", code: "2214", progress: 72 },
  { name: "Rimal Mini Mart", code: "1830", progress: 45 },
  { name: "Naseem Hyper", code: "3091", progress: 90 },
];

export default async function Home() {
  const { t, intlLocale } = await getI18n();

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <BatLogo />
            <div className="leading-tight">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                {t("brand.programName")}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <Suspense>
              <AuthButton />
            </Suspense>
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">
              {t("home.badge")}
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
                {t("home.headline")}
              </h1>
              <p className="text-base text-muted-foreground">
                {t("home.description")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/auth/sign-up">{t("auth.actions.getStarted")}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/auth/login">{t("auth.actions.signIn")}</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.titleKey}
                  className="rounded-2xl border bg-card/80 p-4 shadow-sm"
                >
                  <p className="text-sm font-semibold">
                    {t(item.titleKey)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t(item.descriptionKey)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border bg-card/80 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {t("home.snapshot.subtitle")}
                </p>
                <p className="text-lg font-semibold">
                  {t("home.snapshot.title")}
                </p>
              </div>
              <div className="rounded-full border px-3 py-1 text-xs font-semibold">
                {t("home.snapshot.customersCount", {
                  count: formatNumber(sampleCustomers.length, intlLocale),
                })}
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {sampleCustomers.map((customer) => (
                <div
                  key={customer.name}
                  className="rounded-2xl border bg-background/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t("common.sapLabel", { code: customer.code })}
                      </p>
                    </div>
                    <div className="text-xs font-semibold text-primary">
                      {customer.progress}%
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${customer.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16">
        <div className="grid gap-8 rounded-3xl border bg-card/70 p-6 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {t("home.speed.overline")}
            </p>
            <h2 className="text-2xl font-semibold">
              {t("home.speed.title")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("home.speed.description")}
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 text-center text-xs text-muted-foreground">
          <p>{t("home.footer")}</p>
        </div>
      </footer>
    </main>
  );
}
