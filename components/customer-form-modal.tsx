"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useI18n } from "@/components/i18n-provider";
import { formatWeekday } from "@/lib/dates";

const weekdays = [0, 1, 2, 3, 4, 5, 6];

const parsePositiveInt = (value: string) => {
  if (!value.trim()) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
};

const parseOptionalPositiveInt = (value: string) =>
  value.trim() ? parsePositiveInt(value) : null;

export type CustomerRecord = {
  id: string;
  name: string;
  sapCode: string | null;
  representativeName: string | null;
  representativePhone: string | null;
  isActive: boolean | null;
  plannedVisits: number | null;
  monthlyTarget: number | null;
};

type CustomerFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  customer: CustomerRecord | null;
  scheduleDays: number[];
  onClose: () => void;
  onSaved: (customer: CustomerRecord, scheduleDays: number[]) => void;
};

export function CustomerFormModal({
  open,
  mode,
  customer,
  scheduleDays,
  onClose,
  onSaved,
}: CustomerFormModalProps) {
  const { t, intlLocale } = useI18n();
  const [name, setName] = useState("");
  const [sapCode, setSapCode] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [representativePhone, setRepresentativePhone] = useState("");
  const [days, setDays] = useState<number[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [plannedVisits, setPlannedVisits] = useState("");
  const [monthlyTarget, setMonthlyTarget] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(customer?.name ?? "");
      setSapCode(customer?.sapCode ?? "");
      setRepresentativeName(customer?.representativeName ?? "");
      setRepresentativePhone(customer?.representativePhone ?? "");
      setDays(scheduleDays ?? []);
      setIsActive(customer?.isActive ?? true);
      setPlannedVisits(
        customer?.plannedVisits ? String(customer.plannedVisits) : "",
      );
      setMonthlyTarget(
        customer?.monthlyTarget ? String(customer.monthlyTarget) : "",
      );
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, customer, scheduleDays]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  const handleToggleDay = (value: number) => {
    setDays((prev) =>
      prev.includes(value) ? prev.filter((day) => day !== value) : [...prev, value],
    );
  };

  const handleSubmit = async () => {
    if (!name.trim() || !sapCode.trim()) {
      setError(t("customerForm.errors.required"));
      return;
    }

    const parsedPlannedVisits = parsePositiveInt(plannedVisits);
    if (parsedPlannedVisits === null) {
      setError(t("customerForm.errors.plannedVisits"));
      return;
    }

    const parsedMonthlyTarget = parseOptionalPositiveInt(monthlyTarget);
    if (monthlyTarget.trim() && parsedMonthlyTarget === null) {
      setError(t("customerForm.errors.monthlyTarget"));
      return;
    }

    let endpoint = "/api/customers";
    let method: "POST" | "PATCH" = "POST";

    if (mode === "edit") {
      if (!customer?.id) {
        setError(t("customerForm.errors.missingId"));
        return;
      }
      endpoint = `/api/customers/${customer.id}`;
      method = "PATCH";
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      name: name.trim(),
      sapCode: sapCode.trim(),
      representativeName: representativeName.trim() || null,
      representativePhone: representativePhone.trim() || null,
      scheduleDays: days,
      isActive,
      plannedVisits: parsedPlannedVisits,
      totalOuterTarget: parsedMonthlyTarget,
    };

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(t("customerForm.errors.saveFailed"));
      }

      const result = await response.json();
      onSaved(result.customer, result.scheduleDays ?? []);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t("customerForm.errors.saveFailed"),
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <button
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label={t("common.close")}
      />
      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border bg-background p-6 shadow-xl">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {mode === "create"
              ? t("customerForm.createTitle")
              : t("customerForm.editTitle")}
          </p>
          <h2 className="text-xl font-semibold">
            {mode === "create"
              ? t("customerForm.newProfile")
              : customer?.name}
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("customerForm.fields.name")}
            </label>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("customerForm.fields.sapCode")}
            </label>
            <Input
              value={sapCode}
              onChange={(event) => setSapCode(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("customerForm.fields.representative")}
            </label>
            <Input
              value={representativeName}
              onChange={(event) => setRepresentativeName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("customerForm.fields.phone")}
            </label>
            <Input
              type="tel"
              value={representativePhone}
              onChange={(event) => setRepresentativePhone(event.target.value)}
            />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {t("customerForm.scheduleTitle")}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {weekdays.map((day) => (
              <label
                key={day}
                className="flex items-center justify-between rounded-2xl border bg-card/70 px-3 py-2 text-sm"
              >
                <span>{formatWeekday(day, intlLocale, "long")}</span>
                <Checkbox
                  checked={days.includes(day)}
                  onCheckedChange={() => handleToggleDay(day)}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {t("customerForm.targetsTitle")}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerForm.fields.plannedVisits")}
              </label>
              <Input
                type="number"
                min={1}
                step={1}
                value={plannedVisits}
                onChange={(event) => setPlannedVisits(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {t("customerForm.fields.monthlyTarget")}
              </label>
              <Input
                type="number"
                min={1}
                step={1}
                value={monthlyTarget}
                onChange={(event) => setMonthlyTarget(event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Checkbox
            checked={isActive}
            onCheckedChange={(value) => setIsActive(Boolean(value))}
          />
          <span className="text-sm">{t("customerForm.activeLabel")}</span>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("customerForm.buttons.cancel")}
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? t("customerForm.buttons.saving")
              : t("customerForm.buttons.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
