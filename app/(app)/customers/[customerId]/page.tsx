import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRiyadhDateInfo, formatDateShort } from "@/lib/dates";
import { formatCurrency, formatNumber } from "@/lib/format";

type CustomerDetailPageProps = {
  params: {
    customerId: string;
  };
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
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

  const customerId = params.customerId;
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select(
      "id, name, sap_code, representative_name, representative_phone, is_active",
    )
    .eq("id", customerId)
    .eq("user_id", authData.user.id)
    .single();

  if (customerError || !customer) {
    notFound();
  }

  const { monthStartIso, day, daysInMonth } = getRiyadhDateInfo();
  const timeProgress = Math.round((day / daysInMonth) * 100);

  const { data: schedule } = await supabase
    .from("customer_visit_schedule")
    .select("weekday")
    .eq("customer_id", customerId)
    .eq("user_id", authData.user.id);

  const { data: targets } = await supabase
    .from("customer_monthly_targets")
    .select("id, total_quantity_target, reward_value, reward_type")
    .eq("customer_id", customerId)
    .eq("user_id", authData.user.id)
    .eq("month", monthStartIso)
    .limit(1);

  const target = targets?.[0] ?? null;

  const { data: productTargets } = target
    ? await supabase
        .from("customer_product_targets")
        .select("product_id, target_quantity, reward_value, reward_type")
        .eq("customer_monthly_target_id", target.id)
        .eq("user_id", authData.user.id)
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

  const saleIds = (sales ?? []).map((sale) => sale.id);
  const { data: saleItems } = saleIds.length
    ? await supabase
        .from("sale_items")
        .select("sale_id, product_id, quantity, unit_price, total_price")
        .in("sale_id", saleIds)
        .eq("user_id", authData.user.id)
    : { data: [] };

  const { data: products } = await supabase
    .from("products")
    .select("id, name, currency")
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

  const days = (schedule ?? []).map((entry) => entry.weekday);
  const weekdayLabels = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const weekdayLabelsAr = [
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];
  const scheduleLabel = days.length
    ? days
        .slice()
        .sort((a, b) => a - b)
        .map((entry) => weekdayLabels[entry])
        .join(", ")
    : "--";
  const scheduleLabelAr = days.length
    ? days
        .slice()
        .sort((a, b) => a - b)
        .map((entry) => weekdayLabelsAr[entry])
        .join("، ")
    : "--";

  const quantityTarget = target?.total_quantity_target ?? null;
  const achievedQuantity = progressEntry?.total_quantity ?? 0;
  const achievedAmount = progressEntry?.total_amount ?? null;
  const quantityProgress =
    quantityTarget && quantityTarget > 0
      ? Math.min(100, Math.round((achievedQuantity / quantityTarget) * 100))
      : 0;
  const formatRewardType = (value?: string | null) =>
    value ? value.replace(/_/g, " ") : "fixed";

  const currency = products?.find((product) => product.currency)?.currency ?? "SAR";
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
          Back to customers
        </Link>
        <span className="rounded-full border px-3 py-1 text-xs font-semibold">
          {customer.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      <section className="rounded-3xl border bg-card/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Customer details
            </p>
            <h1 className="text-3xl font-semibold">{customer.name}</h1>
            <p className="text-sm text-muted-foreground">
              {customer.sap_code ? `SAP ${customer.sap_code}` : "SAP --"}
            </p>
          </div>
          <div className="rounded-2xl border bg-background/70 px-4 py-3 text-xs">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Visit days
            </p>
            <p className="text-sm font-semibold">{scheduleLabel}</p>
            <p className="text-xs text-muted-foreground" dir="rtl" lang="ar">
              {scheduleLabelAr}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border bg-card/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Customer info</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Representative
              </p>
              <p className="text-base font-semibold">
                {customer.representative_name ?? "--"}
              </p>
              <p className="text-xs text-muted-foreground">
                {customer.representative_phone ?? "--"}
              </p>
            </div>
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Current month
              </p>
              <p className="text-base font-semibold">
                {formatNumber(achievedQuantity)} outer
              </p>
              {pricingEnabled && (
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(achievedAmount, currency)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-card/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Targets & progress</h2>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Monthly target
              </p>
              <p className="text-base font-semibold">
                {formatNumber(quantityTarget)} outer
              </p>
              <p className="text-xs text-muted-foreground">
                Achieved {formatNumber(achievedQuantity)} outer
              </p>
              {target?.reward_value ? (
                <p className="text-xs text-muted-foreground">
                  Reward {formatCurrency(target.reward_value, currency)} •{" "}
                  {formatRewardType(target.reward_type)}
                </p>
              ) : null}
              <div className="mt-3 h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${quantityProgress}%` }}
                />
              </div>
            </div>

            {pricingEnabled && (
              <div className="rounded-2xl border bg-background/70 p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Monetary progress
                </p>
                <p className="text-base font-semibold">
                  {formatCurrency(achievedAmount, currency)}
                </p>
              </div>
            )}

            <div className="rounded-2xl border bg-background/70 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Month pace
              </p>
              <p className="text-base font-semibold">{timeProgress}%</p>
              <p className="text-xs text-muted-foreground">
                Day {day} of {daysInMonth}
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
        <h2 className="text-lg font-semibold">Per-product targets</h2>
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
                    {product?.name ?? "Product"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Target {formatNumber(targetEntry.target_quantity)} outer
                  </p>
                  {targetEntry.reward_value ? (
                    <p className="text-xs text-muted-foreground">
                      Reward {formatCurrency(targetEntry.reward_value, currency)} •{" "}
                      {formatRewardType(targetEntry.reward_type)}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No per-product targets set for this month.
          </p>
        )}
      </section>

      <section className="rounded-3xl border bg-card/80 p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Sales history</h2>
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
                        {formatDateShort(sale.sale_date)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatNumber(sale.total_quantity)} outer
                      </p>
                      {pricingEnabled && (
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(sale.total_amount, currency)}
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
                        <span>{productMap.get(item.product_id)?.name ?? "Product"}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatNumber(item.quantity)} outer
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
            No sales recorded yet.
          </p>
        )}
      </section>
    </div>
  );
}
