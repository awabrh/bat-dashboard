import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.name || !body.sapCode) {
    return NextResponse.json(
      { error: "Customer name and SAP code are required." },
      { status: 400 },
    );
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({
      user_id: authData.user.id,
      name: body.name,
      sap_code: body.sapCode,
      representative_name: body.representativeName ?? null,
      representative_phone: body.representativePhone ?? null,
      is_active: body.isActive ?? true,
    })
    .select(
      "id, name, sap_code, representative_name, representative_phone, is_active",
    )
    .single();

  if (customerError || !customer) {
    return NextResponse.json(
      { error: "Unable to create customer." },
      { status: 500 },
    );
  }

  const scheduleDays = Array.isArray(body.scheduleDays)
    ? body.scheduleDays.filter(
        (day: number) => Number.isInteger(day) && day >= 0 && day <= 6,
      )
    : [];

  if (scheduleDays.length > 0) {
    const { error: scheduleError } = await supabase
      .from("customer_visit_schedule")
      .insert(
        scheduleDays.map((weekday: number) => ({
          user_id: authData.user.id,
          customer_id: customer.id,
          weekday,
        })),
      );

    if (scheduleError) {
      await supabase.from("customers").delete().eq("id", customer.id);
      return NextResponse.json(
        { error: "Unable to save customer schedule." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({
    customer: {
      id: customer.id,
      name: customer.name,
      sapCode: customer.sap_code,
      representativeName: customer.representative_name,
      representativePhone: customer.representative_phone,
      isActive: customer.is_active,
    },
    scheduleDays,
  });
}
