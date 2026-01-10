import { CustomersClient } from "@/components/customers-client";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getRiyadhDateInfo } from "@/lib/dates";

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/auth/login");
  }

  const { data: customers } = await supabase
    .from("customers")
    .select(
      "id, name, sap_code, rep_name, rep_phone, is_active",
    )
    .eq("user_id", authData.user.id)
    .order("name");

  const customerIds = (customers ?? []).map((customer) => customer.id);
  const { monthStartIso } = getRiyadhDateInfo();
  const { data: plannedTargets } = customerIds.length
    ? await supabase
        .from("customer_targets")
        .select("customer_id, planned_visits, total_outer_target")
        .eq("month", monthStartIso)
        .in("customer_id", customerIds)
    : { data: [] };

  const targetByCustomer = new Map(
    (plannedTargets ?? []).map((entry) => [
      entry.customer_id,
      {
        plannedVisits: entry.planned_visits,
        monthlyTarget: entry.total_outer_target,
      },
    ]),
  );

  const { data: schedules } = customerIds.length
    ? await supabase
        .from("customer_visit_days")
        .select("customer_id, day_of_week")
        .in("customer_id", customerIds)
    : { data: [] };

  return (
    <CustomersClient
      customers={(customers ?? []).map((customer) => ({
        id: customer.id,
        name: customer.name,
        sapCode: customer.sap_code,
        representativeName: customer.rep_name,
        representativePhone: customer.rep_phone,
        isActive: customer.is_active,
        plannedVisits: targetByCustomer.get(customer.id)?.plannedVisits ?? null,
        monthlyTarget: targetByCustomer.get(customer.id)?.monthlyTarget ?? null,
      }))}
      schedules={(schedules ?? []).map((entry) => ({
        customerId: entry.customer_id,
        weekday: entry.day_of_week,
      }))}
    />
  );
}
