"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const weekdays = [
  { value: 0, label: "Sunday", labelAr: "الأحد" },
  { value: 1, label: "Monday", labelAr: "الإثنين" },
  { value: 2, label: "Tuesday", labelAr: "الثلاثاء" },
  { value: 3, label: "Wednesday", labelAr: "الأربعاء" },
  { value: 4, label: "Thursday", labelAr: "الخميس" },
  { value: 5, label: "Friday", labelAr: "الجمعة" },
  { value: 6, label: "Saturday", labelAr: "السبت" },
];

export type CustomerRecord = {
  id: string;
  name: string;
  sapCode: string | null;
  representativeName: string | null;
  representativePhone: string | null;
  isActive: boolean | null;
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
  const [name, setName] = useState("");
  const [sapCode, setSapCode] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [representativePhone, setRepresentativePhone] = useState("");
  const [days, setDays] = useState<number[]>([]);
  const [isActive, setIsActive] = useState(true);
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
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, customer, scheduleDays]);

  if (!open) return null;

  const handleToggleDay = (value: number) => {
    setDays((prev) =>
      prev.includes(value) ? prev.filter((day) => day !== value) : [...prev, value],
    );
  };

  const handleSubmit = async () => {
    if (!name.trim() || !sapCode.trim()) {
      setError("Customer name and SAP code are required.");
      return;
    }

    if (mode === "edit" && !customer?.id) {
      setError("Missing customer id for update.");
      return;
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
    };

    const endpoint =
      mode === "create" ? "/api/customers" : `/api/customers/${customer.id}`;

    try {
      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Unable to save customer.");
      }

      const result = await response.json();
      onSaved(result.customer, result.scheduleDays ?? []);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save customer.",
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
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative w-full max-w-2xl rounded-3xl border bg-background p-6 shadow-xl">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {mode === "create" ? "Add customer" : "Edit customer"}
          </p>
          <h2 className="text-xl font-semibold">
            {mode === "create" ? "New customer profile" : customer?.name}
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Customer name
            </label>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              SAP code
            </label>
            <Input
              value={sapCode}
              onChange={(event) => setSapCode(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Representative
            </label>
            <Input
              value={representativeName}
              onChange={(event) => setRepresentativeName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Phone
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
            Scheduled visit days
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {weekdays.map((day) => (
              <label
                key={day.value}
                className="flex items-center justify-between rounded-2xl border bg-card/70 px-3 py-2 text-sm"
              >
                <span>{day.label}</span>
                <span className="text-xs text-muted-foreground" dir="rtl" lang="ar">
                  {day.labelAr}
                </span>
                <Checkbox
                  checked={days.includes(day.value)}
                  onCheckedChange={() => handleToggleDay(day.value)}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Checkbox
            checked={isActive}
            onCheckedChange={(value) => setIsActive(Boolean(value))}
          />
          <span className="text-sm">Active customer</span>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save customer"}
          </Button>
        </div>
      </div>
    </div>
  );
}
