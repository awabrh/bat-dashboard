import { DashboardClient } from "@/components/dashboard-client";
import { createClient } from "@/lib/supabase/server";
import { formatDateLong, getRiyadhDateInfo } from "@/lib/dates";
import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/server";

export default async function DashboardPage() {
  const { t, intlLocale } = await getI18n();
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/auth/login");
  }

  const { date, todayIso, monthStartIso, weekday, year, month } =
    getRiyadhDateInfo();
  const dateLabel = formatDateLong(date, intlLocale);
  const nextMonthStartIso = new Date(Date.UTC(year, month + 1, 1))
    .toISOString()
    .slice(0, 10);

  const { data: customers, error: customersError } = await supabase
    .from("customers")
    .select("id, name, sap_code, is_active")
    .eq("user_id", authData.user.id)
    .eq("is_active", true)
    .order("name");

  const customerIds = customers?.map((customer) => customer.id) ?? [];

  const { data: schedule, error: scheduleError } = customerIds.length
    ? await supabase
        .from("customer_visit_days")
        .select("customer_id, day_of_week")
        .in("customer_id", customerIds)
        .eq("day_of_week", weekday)
    : { data: [], error: null };

  const scheduledCustomerIds = new Set(
    (schedule ?? []).map((entry) => entry.customer_id),
  );
  const scheduledCustomers = (customers ?? []).filter((customer) =>
    scheduledCustomerIds.has(customer.id),
  );
  const scheduledIds = scheduledCustomers.map((customer) => customer.id);

  const { data: targets } = scheduledIds.length
    ? await supabase
        .from("customer_targets")
        .select("customer_id, total_outer_target, planned_visits")
        .eq("month", monthStartIso)
        .in("customer_id", scheduledIds)
    : { data: [] };

  const { data: progress } = scheduledIds.length
    ? await supabase
        .from("customer_monthly_progress")
        .select("customer_id, total_quantity, total_amount")
        .eq("month", monthStartIso)
        .in("customer_id", scheduledIds)
    : { data: [] };

  const { data: salesToday } = scheduledIds.length
    ? await supabase
        .from("sales")
        .select("customer_id, sale_date")
        .eq("sale_date", todayIso)
        .eq("user_id", authData.user.id)
        .in("customer_id", scheduledIds)
    : { data: [] };

  const { data: monthlySales } = scheduledIds.length
    ? await supabase
        .from("sales")
        .select("customer_id, sale_date")
        .eq("user_id", authData.user.id)
        .gte("sale_date", monthStartIso)
        .lt("sale_date", nextMonthStartIso)
        .in("customer_id", scheduledIds)
    : { data: [] };

  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, price, currency")
    .eq("is_active", true)
    .order("name");

  const targetMap = new Map(
    (targets ?? []).map((target) => [
      target.customer_id,
      {
        totalOuterTarget: target.total_outer_target,
        plannedVisits: target.planned_visits,
      },
    ]),
  );
  const progressMap = new Map(
    (progress ?? []).map((entry) => [
      entry.customer_id,
      {
        totalQuantity: entry.total_quantity,
        totalAmount: entry.total_amount,
      },
    ]),
  );
  const monthlySalesCountMap = new Map<string, number>();
  (monthlySales ?? []).forEach((entry) => {
    monthlySalesCountMap.set(
      entry.customer_id,
      (monthlySalesCountMap.get(entry.customer_id) ?? 0) + 1,
    );
  });
  const salesTodaySet = new Set(
    (salesToday ?? []).map((entry) => entry.customer_id),
  );

  const customersForDashboard = scheduledCustomers.map((customer) => {
    const progressEntry = progressMap.get(customer.id);
    const targetEntry = targetMap.get(customer.id);
    return {
      id: customer.id,
      name: customer.name,
      sapCode: customer.sap_code,
      targetTotal: targetEntry?.totalOuterTarget ?? null,
      plannedVisits: targetEntry?.plannedVisits ?? null,
      visitsCompleted: monthlySalesCountMap.get(customer.id) ?? 0,
      achievedQuantity: progressEntry?.totalQuantity ?? 0,
      achievedAmount: progressEntry?.totalAmount ?? null,
      hasSaleToday: salesTodaySet.has(customer.id),
    };
  });

  const pricingEnabled = (products ?? []).some(
    (product) => product.price !== null,
  );
  const currency =
    products?.find((product) => product.currency)?.currency ?? "SAR";

  const errorMessage =
    scheduleError || customersError
      ? t("errors.dashboardLoad")
      : null;

  return (
    <div className="flex flex-col gap-6">
      {errorMessage && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {errorMessage}
        </div>
      )}
      <DashboardClient
        dateLabel={dateLabel}
        customers={customersForDashboard}
        products={(products ?? []).map((product) => ({
          id: product.id,
          name: product.name,
          sku: product.sku,
          unitPrice: product.price,
          currency: product.currency,
        }))}
        pricingEnabled={pricingEnabled}
        currency={currency}
      />
    </div>
  );
}
