import { CustomersClient } from "@/components/customers-client";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/auth/login");
  }

  const { data: customers } = await supabase
    .from("customers")
    .select(
      "id, name, sap_code, representative_name, representative_phone, is_active",
    )
    .eq("user_id", authData.user.id)
    .order("name");

  const { data: schedules } = await supabase
    .from("customer_visit_schedule")
    .select("customer_id, weekday")
    .eq("user_id", authData.user.id);

  return (
    <CustomersClient
      customers={(customers ?? []).map((customer) => ({
        id: customer.id,
        name: customer.name,
        sapCode: customer.sap_code,
        representativeName: customer.representative_name,
        representativePhone: customer.representative_phone,
        isActive: customer.is_active,
      }))}
      schedules={(schedules ?? []).map((entry) => ({
        customerId: entry.customer_id,
        weekday: entry.weekday,
      }))}
    />
  );
}
