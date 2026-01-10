"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber } from "@/lib/format";
import { SaleEntryModal } from "@/components/sale-entry-modal";
import { useI18n } from "@/components/i18n-provider";

export type DashboardCustomer = {
  id: string;
  name: string;
  sapCode: string | null;
  targetTotal: number | null;
  plannedVisits: number | null;
  visitsCompleted: number;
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
  const { t, intlLocale } = useI18n();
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
              {t("dashboard.title")}
            </p>
            <h1 className="text-3xl font-semibold">{t("dashboard.subtitle")}</h1>
            <p className="text-sm text-muted-foreground">{dateLabel}</p>
            <p className="text-sm text-muted-foreground">
              {t("dashboard.description")}
            </p>
          </div>
          <div className="rounded-2xl border bg-background/70 px-4 py-3 text-xs">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {t("dashboard.scheduledToday")}
            </p>
            <p className="text-lg font-semibold">
              {t("dashboard.scheduledCount", {
                count: formatNumber(scheduledCount, intlLocale),
              })}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.achievedSummary", {
                achieved: formatNumber(totals.totalAchieved, intlLocale),
                target: formatNumber(totals.totalTarget, intlLocale),
              })}
            </p>
          </div>
        </div>
      </section>

      {scheduledCount === 0 ? (
        <section className="rounded-3xl border bg-card/70 p-6 text-center text-sm text-muted-foreground">
          {t("dashboard.noCustomers")}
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
            const remainingTarget =
              customer.targetTotal !== null
                ? Math.max(
                  0,
                  customer.targetTotal - (customer.achievedQuantity ?? 0),
                )
                : null;
            const visitsLeft =
              customer.plannedVisits !== null
                ? Math.max(0, customer.plannedVisits - customer.visitsCompleted)
                : null;
            const perVisitTarget =
              remainingTarget !== null && visitsLeft && visitsLeft > 0
                ? Math.ceil(remainingTarget / visitsLeft)
                : null;

            return (
              <div
                key={customer.id}
                className="rounded-3xl border bg-card/80 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {customer.sapCode
                        ? t("common.sapLabel", { code: customer.sapCode })
                        : t("common.sapPlaceholder")}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    disabled={customer.hasSaleToday}
                    onClick={() => setActiveCustomer(customer)}
                  >
                    {customer.hasSaleToday
                      ? t("dashboard.saleRecorded")
                      : t("dashboard.addSale")}
                  </Button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {t("dashboard.monthlyTarget")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(customer.targetTotal, intlLocale)}{" "}
                      {t("common.outerUnit")}
                    </p>
                  </div>
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {t("dashboard.achieved")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(customer.achievedQuantity, intlLocale)}{" "}
                      {t("common.outerUnit")}
                    </p>
                  </div>
                  {pricingEnabled && (
                    <div className="rounded-2xl border bg-background/70 p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        {t("dashboard.monetaryTotal")}
                      </p>
                      <p className="text-base font-semibold">
                        {formatCurrency(
                          customer.achievedAmount,
                          currency,
                          intlLocale,
                        )}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {t("dashboard.remainingTarget")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(remainingTarget, intlLocale)}{" "}
                      {t("common.outerUnit")}
                    </p>
                  </div>
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {t("dashboard.visitsLeft")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(visitsLeft, intlLocale)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {customer.plannedVisits !== null
                        ? t("dashboard.visitPlan", {
                          planned: formatNumber(
                            customer.plannedVisits,
                            intlLocale,
                          ),
                          completed: formatNumber(
                            customer.visitsCompleted,
                            intlLocale,
                          ),
                        })
                        : t("common.notAvailable")}
                    </p>
                  </div>
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {t("dashboard.perVisitTarget")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatNumber(perVisitTarget, intlLocale)}{" "}
                      {t("common.outerUnit")}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{t("dashboard.progress")}</span>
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
