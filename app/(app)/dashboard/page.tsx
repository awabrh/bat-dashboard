import { DashboardClient } from "@/components/dashboard-client";
import { createClient } from "@/lib/supabase/server";
import { getRiyadhDateInfo } from "@/lib/dates";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/auth/login");
  }

  const { date, todayIso, monthStartIso, weekday } = getRiyadhDateInfo();
  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);

  const { data: schedule, error: scheduleError } = await supabase
    .from("customer_visit_schedule")
    .select("customer_id, weekday")
    .eq("user_id", authData.user.id)
    .eq("weekday", weekday);

  const customerIds = schedule?.map((item) => item.customer_id) ?? [];

  const { data: customers, error: customersError } = customerIds.length
    ? await supabase
        .from("customers")
        .select("id, name, sap_code, is_active")
        .in("id", customerIds)
        .eq("user_id", authData.user.id)
        .eq("is_active", true)
        .order("name")
    : { data: [], error: null };

  const { data: targets } = customerIds.length
    ? await supabase
        .from("customer_monthly_targets")
        .select("customer_id, total_quantity_target")
        .eq("month", monthStartIso)
        .eq("user_id", authData.user.id)
        .in("customer_id", customerIds)
    : { data: [] };

  const { data: progress } = customerIds.length
    ? await supabase
        .from("customer_monthly_progress")
        .select("customer_id, total_quantity, total_amount")
        .eq("month", monthStartIso)
        .in("customer_id", customerIds)
    : { data: [] };

  const { data: salesToday } = customerIds.length
    ? await supabase
        .from("sales")
        .select("customer_id, sale_date")
        .eq("sale_date", todayIso)
        .eq("user_id", authData.user.id)
        .in("customer_id", customerIds)
    : { data: [] };

  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, unit_price, currency")
    .eq("is_active", true)
    .order("name");

  const targetMap = new Map(
    (targets ?? []).map((target) => [
      target.customer_id,
      target.total_quantity_target,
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
  const salesTodaySet = new Set(
    (salesToday ?? []).map((entry) => entry.customer_id),
  );

  const customersForDashboard = (customers ?? []).map((customer) => {
    const progressEntry = progressMap.get(customer.id);
    return {
      id: customer.id,
      name: customer.name,
      sapCode: customer.sap_code,
      targetTotal: targetMap.get(customer.id) ?? null,
      achievedQuantity: progressEntry?.totalQuantity ?? 0,
      achievedAmount: progressEntry?.totalAmount ?? null,
      hasSaleToday: salesTodaySet.has(customer.id),
    };
  });

  const pricingEnabled = (products ?? []).some(
    (product) => product.unit_price !== null,
  );
  const currency =
    products?.find((product) => product.currency)?.currency ?? "SAR";

  const errorMessage =
    scheduleError || customersError
      ? "Some dashboard data could not be loaded. Verify the Supabase tables."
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
          unitPrice: product.unit_price,
          currency: product.currency,
        }))}
        pricingEnabled={pricingEnabled}
        currency={currency}
      />
    </div>
  );
}
