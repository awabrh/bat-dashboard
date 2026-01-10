"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n-provider";
import type { TranslationKey } from "@/lib/i18n/translate";

type TargetSummary = {
  totalOuterTarget: number | null;
  rewardAmount: number | null;
  rewardType: string | null;
  plannedVisits: number | null;
};

type ProductTargetSummary = {
  productId: string;
  targetQuantity: number | null;
  rewardAmount: number | null;
  rewardType: string | null;
};

type ProductOption = {
  id: string;
  name: string;
  sku: string | null;
  currency: string | null;
};

type ProductTargetDraft = {
  id: string;
  productId: string;
  targetQuantity: string;
  rewardAmount: string;
  rewardType: string;
};

type CustomerTargetsModalProps = {
  customerId: string;
  customerName: string;
  target: TargetSummary | null;
  productTargets: ProductTargetSummary[];
  products: ProductOption[];
  currency: string;
};

type RewardTypeOption = {
  value: string;
  labelKey: TranslationKey;
};

const rewardTypeOptions: RewardTypeOption[] = [
  { value: "fixed", labelKey: "targets.rewardTypes.fixed" },
  { value: "percentage", labelKey: "targets.rewardTypes.percentage" },
  { value: "per_unit", labelKey: "targets.rewardTypes.perUnit" },
  { value: "tiered", labelKey: "targets.rewardTypes.tiered" },
];

const createTargetRow = (
  entry?: ProductTargetSummary,
): ProductTargetDraft => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  productId: entry?.productId ?? "",
  targetQuantity: entry?.targetQuantity
    ? String(entry.targetQuantity)
    : "",
  rewardAmount: entry?.rewardAmount ? String(entry.rewardAmount) : "",
  rewardType: entry?.rewardType ?? "fixed",
});

const parsePositiveInt = (value: string) => {
  if (!value.trim()) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
};

const parseNumber = (value: string) => {
  if (!value.trim()) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
};

export function CustomerTargetsModal({
  customerId,
  customerName,
  target,
  productTargets,
  products,
  currency,
}: CustomerTargetsModalProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [totalTarget, setTotalTarget] = useState("");
  const [plannedVisits, setPlannedVisits] = useState("");
  const [rewardAmount, setRewardAmount] = useState("");
  const [rewardType, setRewardType] = useState("fixed");
  const [rows, setRows] = useState<ProductTargetDraft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasTargets =
    Boolean(target?.totalOuterTarget) || productTargets.length > 0;

  useEffect(() => {
    if (open) {
      setTotalTarget(
        target?.totalOuterTarget ? String(target.totalOuterTarget) : "",
      );
      setPlannedVisits(
        target?.plannedVisits ? String(target.plannedVisits) : "",
      );
      setRewardAmount(target?.rewardAmount ? String(target.rewardAmount) : "");
      setRewardType(target?.rewardType ?? "fixed");
      setRows(
        productTargets.length > 0
          ? productTargets.map((entry) => createTargetRow(entry))
          : [],
      );
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, target, productTargets]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const productOptions = useMemo(
    () =>
      products.map((product) => ({
        value: product.id,
        label: `${product.name}${product.sku ? ` • ${product.sku}` : ""}`,
      })),
    [products],
  );

  const handleSubmit = async () => {
    const totalOuterTarget = parsePositiveInt(totalTarget);
    if (totalTarget.trim() && totalOuterTarget === null) {
      setError(t("targets.errors.totalPositive"));
      return;
    }

    const plannedVisitsValue = parsePositiveInt(plannedVisits);
    if (plannedVisitsValue === null) {
      setError(t("targets.errors.plannedVisits"));
      return;
    }

    const rewardAmountValue = parseNumber(rewardAmount);
    if (rewardAmount.trim() && rewardAmountValue === null) {
      setError(t("targets.errors.rewardNumber"));
      return;
    }

    const normalizedTargets: ProductTargetSummary[] = [];
    let hasInvalidRow = false;

    rows.forEach((row) => {
      const hasValues =
        row.productId || row.targetQuantity.trim() || row.rewardAmount.trim();
      if (!hasValues) return;

      const targetQuantity = parsePositiveInt(row.targetQuantity);
      if (!row.productId || targetQuantity === null) {
        hasInvalidRow = true;
        return;
      }

      const rowRewardAmount = parseNumber(row.rewardAmount);
      if (row.rewardAmount.trim() && rowRewardAmount === null) {
        hasInvalidRow = true;
        return;
      }

      normalizedTargets.push({
        productId: row.productId,
        targetQuantity,
        rewardAmount: rowRewardAmount,
        rewardType: rowRewardAmount !== null ? row.rewardType : null,
      });
    });

    if (hasInvalidRow) {
      setError(t("targets.errors.productTargetInvalid"));
      return;
    }

    const productIds = normalizedTargets.map((entry) => entry.productId);
    if (productIds.length !== new Set(productIds).size) {
      setError(t("targets.errors.productUnique"));
      return;
    }

    if (totalOuterTarget === null && normalizedTargets.length === 0) {
      setError(t("targets.errors.missingTargets"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        totalOuterTarget,
        plannedVisits: plannedVisitsValue,
        rewardAmount: rewardAmountValue,
        rewardType: rewardAmountValue !== null ? rewardType : null,
        rewardCurrency: rewardAmountValue !== null ? currency : null,
        productTargets: normalizedTargets,
      };

      const response = await fetch(`/api/customers/${customerId}/targets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(t("targets.errors.saveFailed"));
      }

      setOpen(false);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t("targets.errors.saveFailed"),
      );
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {hasTargets ? t("targets.actions.edit") : t("targets.actions.set")}
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <button
            className="absolute inset-0 cursor-default"
            onClick={() => setOpen(false)}
            aria-label={t("common.close")}
          />
          <div className="relative w-full max-w-3xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border bg-background p-6 shadow-xl">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {hasTargets ? t("targets.actions.edit") : t("targets.actions.add")}
              </p>
              <h2 className="text-xl font-semibold">{customerName}</h2>
              <p className="text-xs text-muted-foreground">
                {t("targets.description")}
              </p>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("targets.fields.monthlyTotal")}
                </label>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  value={totalTarget}
                  onChange={(event) => setTotalTarget(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("targets.fields.plannedVisits")}
                </label>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  value={plannedVisits}
                  onChange={(event) => setPlannedVisits(event.target.value)}
                />
              </div>
              <div className="rounded-2xl border bg-card/70 p-3 text-xs text-muted-foreground">
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  {t("targets.fields.currency")}
                </p>
                <p className="text-sm font-semibold text-foreground">{currency}</p>
                <p className="text-xs text-muted-foreground">
                  {t("targets.helper.rewardsUseDefault")}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("targets.fields.rewardAmount", { currency })}
                </label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={rewardAmount}
                  onChange={(event) => setRewardAmount(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("targets.fields.rewardType")}
                </label>
                <select
                  value={rewardType}
                  onChange={(event) => setRewardType(event.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {rewardTypeOptions.map((type) => (
                    <option key={type.value} value={type.value}>
                      {t(type.labelKey)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  {t("targets.fields.perProductTitle")}
                </h3>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={products.length === 0}
                  onClick={() => setRows((prev) => [...prev, createTargetRow()])}
                >
                  {t("targets.buttons.addProductTarget")}
                </Button>
              </div>

              {products.length === 0 ? (
                <div className="rounded-2xl border bg-muted/40 p-4 text-sm text-muted-foreground">
                  {t("targets.empty.noProducts")}
                </div>
              ) : rows.length === 0 ? (
                <div className="rounded-2xl border bg-muted/40 p-4 text-sm text-muted-foreground">
                  {t("targets.empty.noTargets")}
                </div>
              ) : (
                <div className="space-y-3">
                  {rows.map((row, index) => (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card/70 p-4"
                    >
                      <div className="flex min-w-[180px] flex-1 flex-col gap-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {t("targets.fields.product")}
                        </label>
                        <select
                          value={row.productId}
                          onChange={(event) => {
                            const nextRows = [...rows];
                            nextRows[index] = {
                              ...nextRows[index],
                              productId: event.target.value,
                            };
                            setRows(nextRows);
                          }}
                          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                          <option value="">
                            {t("targets.fields.selectProduct")}
                          </option>
                          {productOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex w-[130px] flex-col gap-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {t("targets.fields.target")}
                        </label>
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          value={row.targetQuantity}
                          onChange={(event) => {
                            const nextRows = [...rows];
                            nextRows[index] = {
                              ...nextRows[index],
                              targetQuantity: event.target.value,
                            };
                            setRows(nextRows);
                          }}
                        />
                      </div>
                      <div className="flex w-[140px] flex-col gap-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {t("targets.fields.reward", { currency })}
                        </label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={row.rewardAmount}
                          onChange={(event) => {
                            const nextRows = [...rows];
                            nextRows[index] = {
                              ...nextRows[index],
                              rewardAmount: event.target.value,
                            };
                            setRows(nextRows);
                          }}
                        />
                      </div>
                      <div className="flex w-[160px] flex-col gap-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {t("targets.fields.type")}
                        </label>
                        <select
                          value={row.rewardType}
                          onChange={(event) => {
                            const nextRows = [...rows];
                            nextRows[index] = {
                              ...nextRows[index],
                              rewardType: event.target.value,
                            };
                            setRows(nextRows);
                          }}
                          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                          {rewardTypeOptions.map((type) => (
                            <option key={type.value} value={type.value}>
                              {t(type.labelKey)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const nextRows = rows.filter(
                            (entry) => entry.id !== row.id,
                          );
                          setRows(nextRows);
                        }}
                      >
                        {t("targets.buttons.remove")}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                {t("targets.buttons.cancel")}
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? t("targets.buttons.saving")
                  : t("targets.buttons.save")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
