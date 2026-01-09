"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber } from "@/lib/format";
import { SaleEntryModal } from "@/components/sale-entry-modal";

export type DashboardCustomer = {
  id: string;
  name: string;
  sapCode: string | null;
  targetTotal: number | null;
  achievedQuantity: number | null;
  achievedAmount: number | null;
  hasSaleToday: boolean;
};

export type ProductOption = {
  id: string;
  name: string;
  sku: string | null;
  unitPrice: number | null;
  currency: string | null;
};

type DashboardClientProps = {
  dateLabel: string;
  customers: DashboardCustomer[];
  products: ProductOption[];
  pricingEnabled: boolean;
  currency: string;
};

export function DashboardClient({
  dateLabel,
  customers,
  products,
  pricingEnabled,
  currency,
}: DashboardClientProps) {
  const router = useRouter();
  const [activeCustomer, setActiveCustomer] =
    useState<DashboardCustomer | null>(null);

  const scheduledCount = customers.length;

  const totals = useMemo(() => {
    const totalTarget = customers.reduce(
      (acc, customer) => acc + (customer.targetTotal ?? 0),
      0,
    );
    const totalAchieved = customers.reduce(
      (acc, customer) => acc + (customer.achievedQuantity ?? 0),
      0,
    );
    return { totalTarget, totalAchieved };
  }, [customers]);

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl border bg-card/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Main Dashboard
            </p>
            <h1 className="text-3xl font-semibold">Daily Visits</h1>
            <p className="text-sm text-muted-foreground">{dateLabel}</p>
            <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">
              شاشة العمليات اليومية لتسجيل المبيعات السريعة.
            </p>
          </div>
          <div className="rounded-2xl border bg-background/70 px-4 py-3 text-xs">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Scheduled today
            </p>
            <p className="text-lg font-semibold">{scheduledCount} customers</p>
            <p className="text-xs text-muted-foreground">
              Achieved {formatNumber(totals.totalAchieved)} /{" "}
              {formatNumber(totals.totalTarget)} outer
            </p>
          </div>
        </div>
      </section>

      {scheduledCount === 0 ? (
        <section className="rounded-3xl border bg-card/70 p-6 text-center text-sm text-muted-foreground">
          No customers scheduled for today.
        </section>
      ) : (
        <section className="grid gap-4">
          {customers.map((customer) => {
            const progress =
              customer.targetTotal && customer.targetTotal > 0
                ? Math.min(
                    100,
                    Math.round(
                      ((customer.achievedQuantity ?? 0) /
                        customer.targetTotal) *
                        100,
                    ),
                  )
                : 0;

            return (
              <div
                key={customer.id}
                className="rounded-3xl border bg-card/80 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {customer.sapCode ? `SAP ${customer.sapCode}` : "SAP --"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    disabled={customer.hasSaleToday}
                    onClick={() => setActiveCustomer(customer)}
                  >
                    {customer.hasSaleToday ? "Sale recorded" : "+ Add Sale"}
                  </Button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      Monthly target
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(customer.targetTotal)} outer
                    </p>
                  </div>
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      Achieved
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(customer.achievedQuantity)} outer
                    </p>
                  </div>
                  {pricingEnabled && (
                    <div className="rounded-2xl border bg-background/70 p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        Monetary total
                      </p>
                      <p className="text-base font-semibold">
                        {formatCurrency(customer.achievedAmount, currency)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <SaleEntryModal
        open={!!activeCustomer}
        customer={activeCustomer}
        products={products}
        pricingEnabled={pricingEnabled}
        currency={currency}
        onOpenChange={(open) => {
          if (!open) setActiveCustomer(null);
        }}
        onSaleSaved={() => {
          setActiveCustomer(null);
          router.refresh();
        }}
      />
    </div>
  );
}
