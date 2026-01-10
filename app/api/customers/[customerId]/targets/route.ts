import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRiyadhDateInfo } from "@/lib/dates";

type Params = {
  params: Promise<{
    customerId?: string | string[];
  }>;
};

type ProductTargetPayload = {
  productId?: string;
  targetQuantity?: number;
  rewardAmount?: number | null;
  rewardType?: string | null;
};

const rewardTypes = new Set(["fixed", "percentage", "per_unit", "tiered"]);

const logSupabaseError = (context: string, error: unknown) => {
  if (!error) return;
  console.error(`[supabase] ${context}`, error);
};

const parseOptionalPositiveInt = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
};

const parseOptionalNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return parsed;
};

export async function POST(request: Request, { params }: Params) {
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

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id")
    .eq("id", customerId)
    .eq("user_id", authData.user.id)
    .single();

  if (customerError || !customer) {
    if (customerError) {
      logSupabaseError("customers.select", customerError);
    }
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { error: "Invalid target payload." },
      { status: 400 },
    );
  }

  const totalOuterTarget = parseOptionalPositiveInt(body.totalOuterTarget);
  if (body.totalOuterTarget && totalOuterTarget === null) {
    return NextResponse.json(
      { error: "Total target must be a positive integer." },
      { status: 400 },
    );
  }

  const plannedVisits = parseOptionalPositiveInt(body.plannedVisits);
  if (body.plannedVisits !== undefined && plannedVisits === null) {
    return NextResponse.json(
      { error: "Planned visits must be a positive integer." },
      { status: 400 },
    );
  }

  const rewardAmount = parseOptionalNumber(body.rewardAmount);
  if (body.rewardAmount && rewardAmount === null) {
    return NextResponse.json(
      { error: "Reward amount must be a number." },
      { status: 400 },
    );
  }

  const rewardType =
    rewardAmount !== null && rewardTypes.has(body.rewardType)
      ? body.rewardType
      : rewardAmount !== null
        ? "fixed"
        : null;
  const rewardCurrency =
    rewardAmount !== null && typeof body.rewardCurrency === "string"
      ? body.rewardCurrency
      : rewardAmount !== null
        ? "SAR"
        : null;

  const rawProductTargets = Array.isArray(body.productTargets)
    ? (body.productTargets as ProductTargetPayload[])
    : [];
  const normalizedTargets: {
    productId: string;
    targetQuantity: number;
    rewardAmount: number | null;
    rewardType: string | null;
  }[] = [];

  let hasInvalidProductTarget = false;

  rawProductTargets.forEach((entry) => {
    const productId =
      typeof entry.productId === "string" ? entry.productId : "";
    const targetQuantity = parseOptionalPositiveInt(entry.targetQuantity);
    const productRewardAmount = parseOptionalNumber(entry.rewardAmount);
    const productRewardType =
      productRewardAmount !== null && rewardTypes.has(entry.rewardType ?? "")
        ? entry.rewardType ?? null
        : productRewardAmount !== null
          ? "fixed"
          : null;

    if (productId && targetQuantity) {
      normalizedTargets.push({
        productId,
        targetQuantity,
        rewardAmount: productRewardAmount,
        rewardType: productRewardType,
      });
    } else if (productId || entry.targetQuantity) {
      hasInvalidProductTarget = true;
    }
  });

  if (hasInvalidProductTarget) {
    return NextResponse.json(
      { error: "Each product target needs a product and quantity." },
      { status: 400 },
    );
  }

  if (totalOuterTarget === null && normalizedTargets.length === 0) {
    return NextResponse.json(
      { error: "Add a total target or at least one product target." },
      { status: 400 },
    );
  }

  const productIds = normalizedTargets.map((entry) => entry.productId);
  const uniqueProductIds = new Set(productIds);
  if (productIds.length !== uniqueProductIds.size) {
    return NextResponse.json(
      { error: "Each product can only appear once." },
      { status: 400 },
    );
  }

  if (productIds.length > 0) {
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id")
      .in("id", productIds);

    if (productsError || (products ?? []).length !== productIds.length) {
      if (productsError) {
        logSupabaseError("products.select", productsError);
      }
      return NextResponse.json(
        { error: "One or more products are invalid." },
        { status: 400 },
      );
    }
  }

  const { monthStartIso } = getRiyadhDateInfo();

  const { data: existingTargets, error: existingError } = await supabase
    .from("customer_targets")
    .select("id, planned_visits")
    .eq("customer_id", customerId)
    .eq("month", monthStartIso)
    .limit(1);

  if (existingError) {
    logSupabaseError("customer_targets.select", existingError);
  }

  const existingTarget = existingTargets?.[0] ?? null;

  let plannedVisitsValue = plannedVisits;
  if (!existingTarget && plannedVisitsValue === null) {
    const { data: fallbackTargets, error: fallbackError } = await supabase
      .from("customer_targets")
      .select("planned_visits")
      .eq("customer_id", customerId)
      .order("month", { ascending: false })
      .limit(1);
    if (fallbackError) {
      logSupabaseError("customer_targets.select.fallback", fallbackError);
    }
    plannedVisitsValue = fallbackTargets?.[0]?.planned_visits ?? null;
  }

  if (!existingTarget && plannedVisitsValue === null) {
    return NextResponse.json(
      { error: "Planned visits must be a positive integer." },
      { status: 400 },
    );
  }

  const targetPayload: Record<string, unknown> = {
    total_outer_target: totalOuterTarget,
    reward_amount: rewardAmount,
    reward_currency: rewardCurrency,
    reward_type: rewardType,
  };
  if (plannedVisitsValue !== null) {
    targetPayload.planned_visits = plannedVisitsValue;
  }

  const { data: target, error: targetError } = existingTarget
    ? await supabase
        .from("customer_targets")
        .update(targetPayload)
        .eq("id", existingTarget.id)
        .select("id")
        .single()
    : await supabase
        .from("customer_targets")
        .insert({
          customer_id: customerId,
          month: monthStartIso,
          ...targetPayload,
        })
        .select("id")
        .single();

  if (targetError || !target) {
    if (targetError) {
      logSupabaseError("customer_targets.upsert", targetError);
    }
    return NextResponse.json(
      { error: "Unable to save customer targets." },
      { status: 500 },
    );
  }

  const { error: deleteError } = await supabase
    .from("customer_product_targets")
    .delete()
    .eq("customer_target_id", target.id);

  if (deleteError) {
    logSupabaseError("customer_product_targets.delete", deleteError);
    return NextResponse.json(
      { error: "Unable to reset product targets." },
      { status: 500 },
    );
  }

  if (normalizedTargets.length > 0) {
    const { error: insertError } = await supabase
      .from("customer_product_targets")
      .insert(
        normalizedTargets.map((entry) => ({
          customer_target_id: target.id,
          product_id: entry.productId,
          target_quantity: entry.targetQuantity,
          reward_amount: entry.rewardAmount,
          reward_type: entry.rewardType,
        })),
      );

    if (insertError) {
      logSupabaseError("customer_product_targets.insert", insertError);
      return NextResponse.json(
        { error: "Unable to save product targets." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ success: true });
}
