"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n-provider";
import { formatList } from "@/lib/format";
import { formatWeekday } from "@/lib/dates";
import {
  CustomerFormModal,
  type CustomerRecord,
} from "@/components/customer-form-modal";

type ScheduleEntry = {
  customerId: string;
  weekday: number;
};

type CustomersClientProps = {
  customers: CustomerRecord[];
  schedules: ScheduleEntry[];
};

export function CustomersClient({ customers, schedules }: CustomersClientProps) {
  const { t, intlLocale } = useI18n();
  const [list, setList] = useState(customers);
  const [scheduleByCustomer, setScheduleByCustomer] = useState(() => {
    const map = new Map<string, number[]>();
    schedules.forEach((entry) => {
      const existing = map.get(entry.customerId) ?? [];
      map.set(entry.customerId, [...existing, entry.weekday]);
    });
    return map;
  });
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<
    "name" | "sap" | "status" | "rep"
  >("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    customer: CustomerRecord | null;
  }>({ open: false, mode: "create", customer: null });
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filteredList = query
      ? list.filter((customer) => {
          return (
            customer.name.toLowerCase().includes(query) ||
            (customer.sapCode ?? "").toLowerCase().includes(query)
          );
        })
      : list;

    return [...filteredList].sort((a, b) => {
      const direction = sortDir === "asc" ? 1 : -1;
      if (sortKey === "sap") {
        return (
          (a.sapCode ?? "").localeCompare(b.sapCode ?? "") * direction
        );
      }
      if (sortKey === "rep") {
        return (
          (a.representativeName ?? "").localeCompare(
            b.representativeName ?? "",
          ) * direction
        );
      }
      if (sortKey === "status") {
        return (
          Number(Boolean(a.isActive)) - Number(Boolean(b.isActive))
        ) * direction;
      }
      return a.name.localeCompare(b.name) * direction;
    });
  }, [list, search, sortKey, sortDir]);

  const formatSchedule = (days: number[]) => {
    const labels = days
      .slice()
      .sort((a, b) => a - b)
      .map((day) => formatWeekday(day, intlLocale, "short"))
      .filter(Boolean);

    if (labels.length === 0) return t("common.notAvailable");
    return formatList(labels, intlLocale);
  };

  const handleDelete = async (customerId: string) => {
    if (!confirm(t("customers.confirmDelete"))) return;
    setDeletingId(customerId);
    setError(null);
    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(t("customers.errors.deleteFailed"));
      }
      setList((prev) => prev.filter((entry) => entry.id !== customerId));
      setScheduleByCustomer((prev) => {
        const next = new Map(prev);
        next.delete(customerId);
        return next;
      });
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : t("customers.errors.deleteFailed"),
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl border bg-card/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {t("customers.title")}
            </p>
            <h1 className="text-3xl font-semibold">
              {t("customers.subtitle")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("customers.description")}
            </p>
          </div>
          <Button
            onClick={() =>
              setModalState({ open: true, mode: "create", customer: null })
            }
          >
            {t("customers.addCustomer")}
          </Button>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-[1.5fr_1fr_auto] md:items-center">
          <Input
            placeholder={t("customers.searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="flex gap-2">
            <select
              value={sortKey}
              onChange={(event) =>
                setSortKey(
                  event.target.value as "name" | "sap" | "status" | "rep",
                )
              }
              className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="name">{t("customers.sort.name")}</option>
              <option value="sap">{t("customers.sort.sap")}</option>
              <option value="rep">{t("customers.sort.rep")}</option>
              <option value="status">{t("customers.sort.status")}</option>
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
              }
            >
              {sortDir === "asc"
                ? t("customers.sort.asc")
                : t("customers.sort.desc")}
            </Button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <section className="rounded-3xl border bg-card/70 p-6 text-center text-sm text-muted-foreground">
          {t("customers.noCustomers")}
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {filtered.map((customer) => {
            const days = scheduleByCustomer.get(customer.id) ?? [];
            return (
              <div
                key={customer.id}
                className="rounded-3xl border bg-card/80 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {customer.sapCode
                        ? t("common.sapLabel", { code: customer.sapCode })
                        : t("common.sapPlaceholder")}
                    </p>
                  </div>
                  <span className="rounded-full border px-3 py-1 text-xs font-semibold">
                    {customer.isActive
                      ? t("customers.status.active")
                      : t("customers.status.inactive")}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {t("customers.labels.representative")}
                    </p>
                    <p className="font-semibold">
                      {customer.representativeName ??
                        t("common.notAvailable")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {customer.representativePhone ??
                        t("common.notAvailable")}
                    </p>
                  </div>
                  <div className="rounded-2xl border bg-background/70 p-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {t("customers.labels.visitDays")}
                    </p>
                    <p className="font-semibold">
                      {formatSchedule(days)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/customers/${customer.id}`}>
                      {t("customers.actions.viewDetails")}
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setModalState({
                        open: true,
                        mode: "edit",
                        customer,
                      })
                    }
                  >
                    {t("customers.actions.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === customer.id}
                    onClick={() => handleDelete(customer.id)}
                  >
                    {deletingId === customer.id
                      ? t("customers.actions.deleting")
                      : t("customers.actions.delete")}
                  </Button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <CustomerFormModal
        open={modalState.open}
        mode={modalState.mode}
        customer={modalState.customer}
        scheduleDays={
          modalState.customer
            ? scheduleByCustomer.get(modalState.customer.id) ?? []
            : []
        }
        onClose={() =>
          setModalState({ open: false, mode: "create", customer: null })
        }
        onSaved={(updatedCustomer, updatedDays) => {
          setList((prev) => {
            const existing = prev.find(
              (entry) => entry.id === updatedCustomer.id,
            );
            if (existing) {
              return prev.map((entry) =>
                entry.id === updatedCustomer.id ? updatedCustomer : entry,
              );
            }
            return [updatedCustomer, ...prev];
          });
          setScheduleByCustomer((prev) => {
            const next = new Map(prev);
            next.set(updatedCustomer.id, updatedDays);
            return next;
          });
        }}
      />
    </div>
  );
}
