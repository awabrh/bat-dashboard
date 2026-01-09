import Link from "next/link";
import { Suspense } from "react";
import { AuthButton } from "@/components/auth-button";
import { BatLogo } from "@/components/bat-logo";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    title: "Daily Visits",
    titleAr: "زيارات يومية",
    description: "Single-tap sale entry per customer.",
  },
  {
    title: "Monthly Targets",
    titleAr: "أهداف شهرية",
    description: "Track outer quantities with instant progress.",
  },
  {
    title: "Audit Safe",
    titleAr: "توثيق آمن",
    description: "Historical prices stay locked.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <BatLogo />
            <div className="leading-tight">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                Hadaf Incentive Program
              </p>
              <p
                className="text-sm font-semibold"
                dir="rtl"
                lang="ar"
              >
                برنامج هدف للحوافز
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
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
              Mobile-first field tool
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
                Sell fast. Capture every visit.
              </h1>
              <p className="text-base text-muted-foreground">
                A focused workflow for BAT salesmen in Riyadh to log daily
                visits, track targets, and stay audit-safe while moving between
                customers.
              </p>
              <p
                className="text-base text-muted-foreground"
                dir="rtl"
                lang="ar"
              >
                أداة ميدانية سريعة لتسجيل الزيارات اليومية ومتابعة الأهداف
                الشهرية مع توثيق تاريخي آمن للأسعار.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/auth/sign-up">Get started</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/auth/login">Sign in</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border bg-card/80 p-4 shadow-sm"
                >
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground" dir="rtl" lang="ar">
                    {item.titleAr}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border bg-card/80 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Today in Riyadh
                </p>
                <p className="text-lg font-semibold">Visit plan snapshot</p>
              </div>
              <div className="rounded-full border px-3 py-1 text-xs font-semibold">
                3 Customers
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {[
                { name: "Al Waha Market", code: "SAP 2214", progress: 72 },
                { name: "Rimal Mini Mart", code: "SAP 1830", progress: 45 },
                { name: "Naseem Hyper", code: "SAP 3091", progress: 90 },
              ].map((customer) => (
                <div
                  key={customer.name}
                  className="rounded-2xl border bg-background/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {customer.code}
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
              Built for speed
            </p>
            <h2 className="text-2xl font-semibold">
              Minimal taps, maximum clarity
            </h2>
            <p className="text-sm text-muted-foreground">
              Daily sales are captured in seconds, monthly progress updates in
              real time, and historical pricing stays locked for audit safety.
            </p>
          </div>
          <div className="space-y-3">
            <p
              className="text-xs uppercase tracking-[0.3em] text-muted-foreground"
              dir="rtl"
              lang="ar"
            >
              مصمم للسرعة
            </p>
            <h2 className="text-2xl font-semibold" dir="rtl" lang="ar">
              خطوات أقل، وضوح أكثر
            </h2>
            <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">
              تسجيل المبيعات اليومية يتم خلال ثوانٍ، والمتابعة الشهرية تظهر
              مباشرة، والأسعار التاريخية تبقى ثابتة.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 text-center text-xs text-muted-foreground">
          <p>BAT Riyadh · Hadaf Incentive Program</p>
          <p dir="rtl" lang="ar">
            برنامج هدف للحوافز · الرياض
          </p>
        </div>
      </footer>
    </main>
  );
}
