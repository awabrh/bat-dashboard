import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CustomerTargetsModal } from "@/components/customer-targets-modal";
import { createClient } from "@/lib/supabase/server";
import { formatDateShort, formatWeekday, getRiyadhDateInfo } from "@/lib/dates";
import { formatCurrency, formatList, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

type CustomerDetailPageProps = {
  params: {
    customerId: string;
  };
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { t, intlLocale } = await getI18n();

  type SaleItem = {
    sale_id: string;
    product_id: string;
    quantity: number;
    unit_price: number | null;
    total_price: number | null;
  };

  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/auth/login");
  }

  const customerId = (await params).customerId;
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select(
      "id, name, sap_code, rep_name, rep_phone, is_active",
    )
    .eq("id", customerId)
    .eq("user_id", authData.user.id)
    .single();

  if (customerError || !customer) {
    notFound();
  }

  const { monthStartIso, day, daysInMonth, year, month } = getRiyadhDateInfo();
  const nextMonthStartIso = new Date(Date.UTC(year, month + 1, 1))
    .toISOString()
    .slice(0, 10);
  const timeProgress = Math.round((day / daysInMonth) * 100);

  const { data: schedule } = await supabase
    .from("customer_visit_days")
    .select("day_of_week")
    .eq("customer_id", customerId);

  const { data: targets } = await supabase
    .from("customer_targets")
    .select(
      "id, total_outer_target, reward_amount, reward_currency, reward_type, planned_visits",
    )
    .eq("customer_id", customerId)
    .eq("month", monthStartIso)
    .limit(1);

  const target = targets?.[0] ?? null;

  const { data: productTargets } = target
    ? await supabase
      .from("customer_product_targets")
      .select("product_id, target_quantity, reward_amount, reward_type")
      .eq("customer_target_id", target.id)
    : { data: [] };

  const { data: progress } = await supabase
    .from("customer_monthly_progress")
    .select("total_quantity, total_amount")
    .eq("customer_id", customerId)
    .eq("month", monthStartIso);

  const progressEntry = progress?.[0] ?? null;

  const { data: sales } = await supabase
    .from("sales")
    .select("id, sale_date, total_quantity, total_amount")
    .eq("customer_id", customerId)
    .eq("user_id", authData.user.id)
    .order("sale_date", { ascending: false });

  const salesThisMonthCount = (sales ?? []).filter(
    (sale) =>
      sale.sale_date >= monthStartIso && sale.sale_date < nextMonthStartIso,
  ).length;

  const saleIds = (sales ?? []).map((sale) => sale.id);
  const { data: saleItems } = saleIds.length
    ? await supabase
      .from("sale_items")
      .select("sale_id, product_id, quantity, unit_price, total_price")
      .in("sale_id", saleIds)
    : { data: [] };

  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, currency")
    .order("name");

  const productMap = new Map(
    (products ?? []).map((product) => [product.id, product]),
  );

  const saleItemsBySale = new Map<string, SaleItem[]>();
  const typedSaleItems = (saleItems as SaleItem[] | null) ?? [];
  typedSaleItems.forEach((item) => {
    const existing = saleItemsBySale.get(item.sale_id) ?? [];
    saleItemsBySale.set(item.sale_id, [...existing, item]);
  });

  const days = (schedule ?? []).map((entry) => entry.day_of_week);
  const scheduleLabels = days
    .slice()
    .sort((a, b) => a - b)
    .map((entry) => formatWeekday(entry, intlLocale, "short"))
    .filter(Boolean);
  const scheduleLabel = scheduleLabels.length
    ? formatList(scheduleLabels, intlLocale)
    : t("common.notAvailable");

  const quantityTarget = target?.total_outer_target ?? null;
  const plannedVisits = target?.planned_visits ?? null;
  const achievedQuantity = progressEntry?.total_quantity ?? 0;
  const achievedAmount = progressEntry?.total_amount ?? null;
  const quantityProgress =
    quantityTarget && quantityTarget > 0
      ? Math.min(100, Math.round((achievedQuantity / quantityTarget) * 100))
      : 0;
  const visitsLeft =
    plannedVisits !== null
      ? Math.max(0, plannedVisits - salesThisMonthCount)
      : null;
  const remainingTarget =
    quantityTarget !== null
      ? Math.max(0, quantityTarget - achievedQuantity)
      : null;
  const perVisitTarget =
    remainingTarget !== null && visitsLeft && visitsLeft > 0
      ? Math.ceil(remainingTarget / visitsLeft)
      : null;
  const formatRewardType = (value?: string | null) => {
    switch (value) {
      case "percentage":
        return t("targets.rewardTypes.percentage");
      case "per_unit":
        return t("targets.rewardTypes.perUnit");
      case "tiered":
        return t("targets.rewardTypes.tiered");
      case "fixed":
      default:
        return t("targets.rewardTypes.fixed");
    }
  };

  const currency =
    products?.find((product) => product.currency)?.currency ?? "SAR";
  const rewardCurrency = target?.reward_currency ?? currency;
  const pricingEnabled =
    Boolean(achievedAmount) ||
    (saleItems ?? []).some((item) => item.unit_price !== null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/customers"
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("customerDetails.backToCustomers")}
        </Link>
        <span className="rounded-full border px-3 py-1 text-xs font-semibold">
          {customer.is_active
            ? t("customers.status.active")
            : t("customers.status.inactive")}
        </span>
      </div>

      <section className="rounded-3xl border bg-card/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {t("customerDetails.sections.details")}
            </p>
            <h1 className="text-3xl font-semibold">{customer.name}</h1>
            <p className="text-sm text-muted-foreground">
              {customer.sap_code
                ? t("common.sapLabel", { code: customer.sap_code })
                : t("common.sapPlaceholder")}
            </p>
          </div>
          <div className="rounded-2xl border bg-background/70 px-4 py-3 text-xs">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {t("customerDetails.labels.visitDays")}
            </p>
            <p className="text-sm font-semibold">{scheduleLabel}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border bg-card/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            {t("customerDetails.sections.info")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.representative")}
              </p>
              <p className="text-base font-semibold">
                {customer.rep_name ?? t("common.notAvailable")}
              </p>
              <p className="text-xs text-muted-foreground">
                {customer.rep_phone ?? t("common.notAvailable")}
              </p>
            </div>
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.currentMonth")}
              </p>
              <p className="text-base font-semibold">
                {formatNumber(achievedQuantity, intlLocale)}{" "}
                {t("common.outerUnit")}
              </p>
              {pricingEnabled && (
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(achievedAmount, currency, intlLocale)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-card/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {t("customerDetails.sections.targetsProgress")}
            </h2>
            <CustomerTargetsModal
              customerId={customer.id}
              customerName={customer.name}
              target={
                target
                  ? {
                    totalOuterTarget: target.total_outer_target,
                    plannedVisits: target.planned_visits,
                    rewardAmount: target.reward_amount,
                    rewardType: target.reward_type,
                  }
                  : null
              }
              productTargets={(productTargets ?? []).map((entry) => ({
                productId: entry.product_id,
                targetQuantity: entry.target_quantity,
                rewardAmount: entry.reward_amount,
                rewardType: entry.reward_type,
              }))}
              products={(products ?? []).map((product) => ({
                id: product.id,
                name: product.name,
                sku: product.sku ?? null,
                currency: product.currency,
              }))}
              currency={rewardCurrency}
            />
          </div>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.monthlyTarget")}
              </p>
              <p className="text-base font-semibold">
                {formatNumber(quantityTarget, intlLocale)} {t("common.outerUnit")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("customerDetails.labels.achieved", {
                  count: formatNumber(achievedQuantity, intlLocale),
                })}
              </p>
              {target?.reward_amount ? (
                <p className="text-xs text-muted-foreground">
                  {t("customerDetails.labels.reward", {
                    amount: formatCurrency(
                      target.reward_amount,
                      rewardCurrency,
                      intlLocale,
                    ),
                    type: formatRewardType(target.reward_type),
                  })}
                </p>
              ) : null}
              <div className="mt-3 h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${quantityProgress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.visitsLeft")}
              </p>
              <p className="text-base font-semibold">
                {formatNumber(visitsLeft, intlLocale)}
              </p>
              <p className="text-xs text-muted-foreground">
                {plannedVisits !== null
                  ? t("customerDetails.labels.visitPlan", {
                    planned: formatNumber(plannedVisits, intlLocale),
                    completed: formatNumber(salesThisMonthCount, intlLocale),
                  })
                  : t("common.notAvailable")}
              </p>
            </div>

            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.perVisitTarget")}
              </p>
              <p className="text-base font-semibold">
                {formatNumber(perVisitTarget, intlLocale)}{" "}
                {t("common.outerUnit")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("customerDetails.labels.remainingTarget", {
                  count: formatNumber(remainingTarget, intlLocale),
                })}
              </p>
            </div>

            {pricingEnabled && (
              <div className="rounded-2xl border bg-background/70 p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {t("customerDetails.labels.monetaryProgress")}
                </p>
                <p className="text-base font-semibold">
                  {formatCurrency(achievedAmount, currency, intlLocale)}
                </p>
              </div>
            )}

            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerDetails.labels.monthPace")}
              </p>
              <p className="text-base font-semibold">
                {formatNumber(timeProgress, intlLocale)}%
              </p>
              <p className="text-xs text-muted-foreground">
                {t("customerDetails.labels.dayOfMonth", {
                  day: formatNumber(day, intlLocale),
                  total: formatNumber(daysInMonth, intlLocale),
                })}
              </p>
              <div className="mt-3 h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-secondary"
                  style={{ width: `${timeProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border bg-card/80 p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          {t("customerDetails.sections.perProductTargets")}
        </h2>
        {productTargets && productTargets.length > 0 ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {productTargets.map((targetEntry) => {
              const product = productMap.get(targetEntry.product_id);
              return (
                <div
                  key={targetEntry.product_id}
                  className="rounded-2xl border bg-background/70 p-3"
                >
                  <p className="text-sm font-semibold">
                    {product?.name ?? t("common.productFallback")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("customerDetails.labels.target", {
                      count: formatNumber(
                        targetEntry.target_quantity,
                        intlLocale,
                      ),
                    })}
                  </p>
                  {targetEntry.reward_amount ? (
                    <p className="text-xs text-muted-foreground">
                      {t("customerDetails.labels.reward", {
                        amount: formatCurrency(
                          targetEntry.reward_amount,
                          currency,
                          intlLocale,
                        ),
                        type: formatRewardType(targetEntry.reward_type),
                      })}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("customerDetails.empty.noProductTargets")}
          </p>
        )}
      </section>

      <section className="rounded-3xl border bg-card/80 p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          {t("customerDetails.sections.salesHistory")}
        </h2>
        {sales && sales.length > 0 ? (
          <div className="mt-4 space-y-4">
            {sales.map((sale) => {
              const items = saleItemsBySale.get(sale.id) ?? [];
              return (
                <div
                  key={sale.id}
                  className="rounded-2xl border bg-background/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">
                        {formatDateShort(sale.sale_date, intlLocale)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatNumber(sale.total_quantity, intlLocale)}{" "}
                        {t("common.outerUnit")}
                      </p>
                      {pricingEnabled && (
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(
                            sale.total_amount,
                            currency,
                            intlLocale,
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 space-y-2 text-sm">
                    {items.map((item) => (
                      <div
                        key={`${sale.id}-${item.product_id}`}
                        className="flex items-center justify-between rounded-xl border border-dashed px-3 py-2"
                      >
                        <span>
                          {productMap.get(item.product_id)?.name ??
                            t("common.productFallback")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatNumber(item.quantity, intlLocale)}{" "}
                          {t("common.outerUnit")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("customerDetails.empty.noSales")}
          </p>
        )}
      </section>
    </div>
  );
}
