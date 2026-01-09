import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const logSupabaseError = (context: string, error: unknown) => {
  if (!error) return;
  console.error(`[supabase] ${context}`, error);
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError) {
    logSupabaseError("auth.getUser", authError);
  }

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
      rep_name: body.representativeName ?? null,
      rep_phone: body.representativePhone ?? null,
      is_active: body.isActive ?? true,
    })
    .select(
      "id, name, sap_code, rep_name, rep_phone, is_active",
    )
    .single();

  if (customerError || !customer) {
    if (customerError) {
      logSupabaseError("customers.insert", customerError);
    }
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
      .from("customer_visit_days")
      .insert(
        scheduleDays.map((dayOfWeek: number) => ({
          customer_id: customer.id,
          day_of_week: dayOfWeek,
        })),
      );

    if (scheduleError) {
      logSupabaseError("customer_visit_days.insert", scheduleError);
      const { error: rollbackError } = await supabase
        .from("customers")
        .delete()
        .eq("id", customer.id);
      if (rollbackError) {
        logSupabaseError("customers.delete.rollback", rollbackError);
      }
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
      representativeName: customer.rep_name,
      representativePhone: customer.rep_phone,
      isActive: customer.is_active,
    },
    scheduleDays,
  });
}
