"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { DashboardCustomer, ProductOption } from "./dashboard-client";

type SaleItemDraft = {
  id: string;
  productId: string;
  quantity: string;
};

type SaleEntryModalProps = {
  open: boolean;
  customer: DashboardCustomer | null;
  products: ProductOption[];
  pricingEnabled: boolean;
  currency: string;
  onOpenChange: (open: boolean) => void;
  onSaleSaved: () => void;
};

const createItem = () => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  productId: "",
  quantity: "1",
});

export function SaleEntryModal({
  open,
  customer,
  products,
  pricingEnabled,
  currency,
  onOpenChange,
  onSaleSaved,
}: SaleEntryModalProps) {
  const [items, setItems] = useState<SaleItemDraft[]>([createItem()]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setItems([createItem()]);
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, customer?.id]);

  const productMap = useMemo(() => {
    return new Map(products.map((product) => [product.id, product]));
  }, [products]);

  const summary = useMemo(() => {
    const validItems = items.filter(
      (item) => item.productId && Number(item.quantity) > 0,
    );
    const totalQuantity = validItems.reduce(
      (acc, item) => acc + Number(item.quantity),
      0,
    );
    const totalAmount = validItems.reduce((acc, item) => {
      const product = productMap.get(item.productId);
      if (!product?.unitPrice) return acc;
      return acc + Number(item.quantity) * product.unitPrice;
    }, 0);
    const hasAmount = validItems.some(
      (item) => productMap.get(item.productId)?.unitPrice,
    );

    return { totalQuantity, totalAmount, hasAmount, validItems };
  }, [items, productMap]);

  if (!open || !customer) return null;

  const handleSubmit = async () => {
    if (summary.validItems.length === 0) {
      setError("Select at least one product and quantity.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        customerId: customer.id,
        items: summary.validItems.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),
      };
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Unable to record sale.");
      }

      onSaleSaved();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to record sale.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <button
        className="absolute inset-0 cursor-default"
        onClick={() => onOpenChange(false)}
        aria-label="Close"
      />
      <div className="relative w-full max-w-xl rounded-3xl border bg-background p-6 shadow-xl">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Add sale
          </p>
          <h2 className="text-xl font-semibold">{customer.name}</h2>
          <p className="text-xs text-muted-foreground">
            {customer.sapCode ? `SAP ${customer.sapCode}` : "SAP --"}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="mt-6 rounded-2xl border bg-muted/40 p-4 text-sm text-muted-foreground">
            No products available. Add products before recording sales.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {items.map((item, index) => {
              const product = productMap.get(item.productId);
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card/70 p-4"
                >
                  <div className="flex min-w-[180px] flex-1 flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Product
                    </label>
                    <select
                      value={item.productId}
                      onChange={(event) => {
                        const nextItems = [...items];
                        nextItems[index] = {
                          ...nextItems[index],
                          productId: event.target.value,
                        };
                        setItems(nextItems);
                      }}
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Select product</option>
                      {products.map((productOption) => (
                        <option key={productOption.id} value={productOption.id}>
                          {productOption.name}
                          {productOption.sku
                            ? ` • ${productOption.sku}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex w-[120px] flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Quantity
                    </label>
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      value={item.quantity}
                      onChange={(event) => {
                        const nextItems = [...items];
                        nextItems[index] = {
                          ...nextItems[index],
                          quantity: event.target.value,
                        };
                        setItems(nextItems);
                      }}
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1 text-xs text-muted-foreground">
                    <span className="uppercase tracking-[0.2em]">Price</span>
                    <span className="text-sm font-semibold text-foreground">
                      {product?.unitPrice
                        ? formatCurrency(product.unitPrice, currency)
                        : pricingEnabled
                          ? "--"
                          : "Optional"}
                    </span>
                  </div>
                  {items.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const nextItems = items.filter(
                          (entry) => entry.id !== item.id,
                        );
                        setItems(nextItems);
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setItems([...items, createItem()])}
              >
                + Add product
              </Button>
              <div className="rounded-2xl border bg-background/70 px-4 py-3 text-xs">
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Summary
                </p>
                <p className="text-sm font-semibold">
                  {formatNumber(summary.totalQuantity)} outer
                </p>
                {pricingEnabled && summary.hasAmount && (
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(summary.totalAmount, currency)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={products.length === 0 || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? "Saving..." : "Save sale"}
          </Button>
        </div>
      </div>
    </div>
  );
}
