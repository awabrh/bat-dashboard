import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRiyadhDateInfo } from "@/lib/dates";

type SaleItemPayload = {
  productId: string;
  quantity: number;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.customerId || !Array.isArray(body.items)) {
    return NextResponse.json(
      { error: "Invalid sale payload." },
      { status: 400 },
    );
  }

  const items = body.items as SaleItemPayload[];
  const validItems = items.filter(
    (item) => item.productId && Number.isInteger(item.quantity) && item.quantity > 0,
  );

  if (validItems.length === 0) {
    return NextResponse.json(
      { error: "At least one product and quantity is required." },
      { status: 400 },
    );
  }

  const { todayIso } = getRiyadhDateInfo();
  const { data: existingSale } = await supabase
    .from("sales")
    .select("id")
    .eq("customer_id", body.customerId)
    .eq("user_id", authData.user.id)
    .eq("sale_date", todayIso)
    .limit(1);

  if (existingSale && existingSale.length > 0) {
    return NextResponse.json(
      { error: "Sale already recorded for today." },
      { status: 409 },
    );
  }

  const productIds = Array.from(
    new Set(validItems.map((item) => item.productId)),
  );

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, unit_price, currency")
    .in("id", productIds)
    .eq("is_active", true);

  if (productsError || !products || products.length !== productIds.length) {
    return NextResponse.json(
      { error: "Unable to validate products for this sale." },
      { status: 400 },
    );
  }

  const productMap = new Map(
    products.map((product) => [product.id, product]),
  );

  let totalQuantity = 0;
  let totalAmount = 0;
  let hasAmount = false;

  const saleItems = validItems.map((item) => {
    const product = productMap.get(item.productId);
    const unitPrice = product?.unit_price ?? null;
    const totalPrice =
      unitPrice !== null ? Number(item.quantity) * unitPrice : null;

    totalQuantity += Number(item.quantity);
    if (totalPrice !== null) {
      totalAmount += totalPrice;
      hasAmount = true;
    }

    return {
      user_id: authData.user?.id,
      product_id: item.productId,
      quantity: Number(item.quantity),
      unit_price: unitPrice,
      total_price: totalPrice,
    };
  });

  const { data: sale, error: saleError } = await supabase
    .from("sales")
    .insert({
      user_id: authData.user.id,
      customer_id: body.customerId,
      sale_date: todayIso,
      total_quantity: totalQuantity,
      total_amount: hasAmount ? totalAmount : null,
    })
    .select("id")
    .single();

  if (saleError || !sale) {
    return NextResponse.json(
      { error: "Unable to create sale." },
      { status: 500 },
    );
  }

  const { error: itemsError } = await supabase.from("sale_items").insert(
    saleItems.map((item) => ({
      ...item,
      sale_id: sale.id,
    })),
  );

  if (itemsError) {
    await supabase
      .from("sales")
      .delete()
      .eq("id", sale.id)
      .eq("user_id", authData.user.id);
    return NextResponse.json(
      { error: "Unable to create sale items." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
