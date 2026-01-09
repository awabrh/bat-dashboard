import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = {
  params: Promise<{
    customerId?: string | string[];
  }>;
};

const logSupabaseError = (context: string, error: unknown) => {
  if (!error) return;
  console.error(`[supabase] ${context}`, error);
};

export async function PATCH(request: Request, { params }: Params) {
  const routeParams = (await params) ?? {};
  const customerId =
    typeof routeParams.customerId === "string"
      ? routeParams.customerId
      : null;
  if (!customerId) {
    return NextResponse.json(
      { error: "Invalid customer id." },
      { status: 400 },
    );
  }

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
    .update({
      name: body.name,
      sap_code: body.sapCode,
      rep_name: body.representativeName ?? null,
      rep_phone: body.representativePhone ?? null,
      is_active: body.isActive ?? true,
    })
    .eq("id", customerId)
    .eq("user_id", authData.user.id)
    .select(
      "id, name, sap_code, rep_name, rep_phone, is_active",
    )
    .single();

  if (customerError || !customer) {
    if (customerError) {
      logSupabaseError("customers.update", customerError);
    }
    return NextResponse.json(
      { error: "Unable to update customer." },
      { status: 500 },
    );
  }

  const scheduleDays = Array.isArray(body.scheduleDays)
    ? body.scheduleDays.filter(
        (day: number) => Number.isInteger(day) && day >= 0 && day <= 6,
      )
    : [];

  const { error: deleteScheduleError } = await supabase
    .from("customer_visit_days")
    .delete()
    .eq("customer_id", customerId);

  if (deleteScheduleError) {
    logSupabaseError("customer_visit_days.delete", deleteScheduleError);
  }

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
      return NextResponse.json(
        { error: "Unable to update customer schedule." },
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

export async function DELETE(_: Request, { params }: Params) {
  const routeParams = (await params) ?? {};
  const customerId =
    typeof routeParams.customerId === "string"
      ? routeParams.customerId
      : null;
  if (!customerId) {
    return NextResponse.json(
      { error: "Invalid customer id." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError) {
    logSupabaseError("auth.getUser", authError);
  }

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error: deleteScheduleError } = await supabase
    .from("customer_visit_days")
    .delete()
    .eq("customer_id", customerId);

  if (deleteScheduleError) {
    logSupabaseError("customer_visit_days.delete", deleteScheduleError);
  }

  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", customerId)
    .eq("user_id", authData.user.id);

  if (error) {
    logSupabaseError("customers.delete", error);
    return NextResponse.json(
      { error: "Unable to delete customer." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
