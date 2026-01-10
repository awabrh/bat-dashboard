import { spawn, type ChildProcessWithoutNullStreams } from "child_process";
import { randomUUID } from "crypto";
import path from "path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";
import { getRiyadhDateInfo } from "../../../lib/dates";

type CookieEntry = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const testEmail = process.env.SUPABASE_TEST_EMAIL;
const testPassword = process.env.SUPABASE_TEST_PASSWORD;
const testPort = Number(process.env.SUPABASE_TEST_PORT ?? "4020");
const appUrl =
  process.env.SUPABASE_TEST_APP_URL ?? `http://localhost:${testPort}`;

const requiredEnv = [
  ["NEXT_PUBLIC_SUPABASE_URL", supabaseUrl],
  ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", supabaseKey],
  ["SUPABASE_TEST_EMAIL", testEmail],
  ["SUPABASE_TEST_PASSWORD", testPassword],
];

const cookieJar = () => {
  const store = new Map<string, CookieEntry>();
  return {
    getAll: async () => Array.from(store.values()),
    setAll: async (cookies: CookieEntry[]) => {
      cookies.forEach((cookie) => {
        if (!cookie.value) {
          store.delete(cookie.name);
        } else {
          store.set(cookie.name, cookie);
        }
      });
    },
    header: () =>
      Array.from(store.values())
        .map((cookie) => `${cookie.name}=${cookie.value}`)
        .join("; "),
  };
};

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const waitForServer = async (url: string, timeoutMs = 30000) => {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { method: "GET" });
      if (response.ok || response.status === 404) return;
    } catch {
      // Ignore until server is ready.
    }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for Next.js server at ${url}`);
};

const isServerAlive = async (url: string) => {
  try {
    const response = await fetch(url, { method: "GET" });
    return response.ok || response.status === 404;
  } catch {
    return false;
  }
};

const startNextServer = async (port: number) => {
  if (await isServerAlive(appUrl)) {
    return null;
  }

  const nextBin = path.join(
    process.cwd(),
    "node_modules",
    ".bin",
    "next",
  );
  const child = spawn(nextBin, ["dev", "-p", String(port)], {
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: "pipe",
  });

  await waitForServer(appUrl);

  return child;
};

const createAuthedClients = async () => {
  if (!supabaseUrl || !supabaseKey || !testEmail || !testPassword) {
    throw new Error("Missing Supabase test environment variables.");
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword,
  });

  if (error || !data.session) {
    throw new Error(`Supabase sign-in failed: ${error?.message ?? "unknown"}`);
  }

  const jar = cookieJar();
  const browserClient = createBrowserClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: jar.getAll,
      setAll: jar.setAll,
    },
  });

  const { error: sessionError } = await browserClient.auth.setSession({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });

  if (sessionError) {
    throw new Error(`Supabase session setup failed: ${sessionError.message}`);
  }

  return { supabase, cookieHeader: jar.header() };
};

let serverProcess: ChildProcessWithoutNullStreams | null = null;
let supabase: ReturnType<typeof createClient>;
let cookieHeader = "";

beforeAll(async () => {
  const missing = requiredEnv.filter((entry) => !entry[1]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required env vars: ${missing
        .map(([name]) => name)
        .join(", ")}`,
    );
  }

  serverProcess = await startNextServer(testPort);
  const auth = await createAuthedClients();
  supabase = auth.supabase;
  cookieHeader = auth.cookieHeader;
});

afterAll(async () => {
  if (serverProcess) {
    serverProcess.kill("SIGTERM");
  }
});

const apiFetch = (path: string, init?: RequestInit) =>
  fetch(`${appUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
      ...(init?.headers ?? {}),
    },
  });

describe("Supabase API routes", () => {
  test("creates, updates, and deletes a customer", async () => {
    const runId = randomUUID().slice(0, 8);
    const name = `Test Customer ${runId}`;
    const sapCode = `SAP-${runId}`;
    const plannedVisits = 10;
    const plannedVisitsUpdated = 8;
    const totalOuterTarget = 120;
    const totalOuterTargetUpdated = 90;
    let customerId = "";

    try {
      const createResponse = await apiFetch("/api/customers", {
        method: "POST",
        body: JSON.stringify({
          name,
          sapCode,
          representativeName: "Test Rep",
          representativePhone: "0501234567",
          scheduleDays: [1, 3],
          isActive: true,
          plannedVisits,
          totalOuterTarget,
        }),
      });

      expect(createResponse.status).toBe(200);
      const createBody = await createResponse.json();
      customerId = createBody.customer.id;
      expect(createBody.customer.name).toBe(name);
      expect(createBody.scheduleDays).toEqual([1, 3]);

      const { data: customerRecord } = await supabase
        .from("customers")
        .select("name, sap_code, rep_name, rep_phone, is_active")
        .eq("id", customerId)
        .single();

      expect(customerRecord?.sap_code).toBe(sapCode);
      expect(customerRecord?.rep_name).toBe("Test Rep");

      const { data: days } = await supabase
        .from("customer_visit_days")
        .select("day_of_week")
        .eq("customer_id", customerId);

      const storedDays = (days ?? [])
        .map((entry) => entry.day_of_week)
        .sort();
      expect(storedDays).toEqual([1, 3]);

      const { monthStartIso } = getRiyadhDateInfo();
      const { data: targetRecord } = await supabase
        .from("customer_targets")
        .select("planned_visits, total_outer_target")
        .eq("customer_id", customerId)
        .eq("month", monthStartIso)
        .single();

      expect(targetRecord?.planned_visits).toBe(plannedVisits);
      expect(targetRecord?.total_outer_target).toBe(totalOuterTarget);

      const updateResponse = await apiFetch(`/api/customers/${customerId}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: `${name} Updated`,
          sapCode,
          representativeName: "Updated Rep",
          representativePhone: "0509876543",
          scheduleDays: [2, 5],
          isActive: false,
          plannedVisits: plannedVisitsUpdated,
          totalOuterTarget: totalOuterTargetUpdated,
        }),
      });

      expect(updateResponse.status).toBe(200);

      const { data: updated } = await supabase
        .from("customers")
        .select("name, rep_name, rep_phone, is_active")
        .eq("id", customerId)
        .single();

      expect(updated?.name).toBe(`${name} Updated`);
      expect(updated?.rep_phone).toBe("0509876543");
      expect(updated?.is_active).toBe(false);

      const { data: updatedDays } = await supabase
        .from("customer_visit_days")
        .select("day_of_week")
        .eq("customer_id", customerId);

      const storedUpdatedDays = (updatedDays ?? [])
        .map((entry) => entry.day_of_week)
        .sort();
      expect(storedUpdatedDays).toEqual([2, 5]);

      const { data: updatedTargets } = await supabase
        .from("customer_targets")
        .select("planned_visits, total_outer_target")
        .eq("customer_id", customerId)
        .eq("month", monthStartIso)
        .single();

      expect(updatedTargets?.planned_visits).toBe(plannedVisitsUpdated);
      expect(updatedTargets?.total_outer_target).toBe(totalOuterTargetUpdated);

      const deleteResponse = await apiFetch(`/api/customers/${customerId}`, {
        method: "DELETE",
      });

      expect(deleteResponse.status).toBe(200);

      const { data: deleted } = await supabase
        .from("customers")
        .select("id")
        .eq("id", customerId)
        .maybeSingle();

      expect(deleted).toBeNull();
    } finally {
      if (customerId) {
        await supabase.from("customers").delete().eq("id", customerId);
      }
    }
  });

  test("records a sale and blocks duplicate sales in a day", async () => {
    const runId = randomUUID().slice(0, 8);
    const productName = `Test Product ${runId}`;
    const customerName = `Sales Customer ${runId}`;
    const sapCode = `SALE-${runId}`;
    let customerId = "";
    let productId = "";

    try {
      const { data: product, error: productError } = await supabase
        .from("products")
        .insert({
          name: productName,
          sku: `SKU-${runId}`,
          price: 12.5,
          currency: "SAR",
          is_active: true,
        })
        .select("id, price, currency")
        .single();

      if (productError || !product) {
        throw new Error(
          `Failed to seed product: ${productError?.message ?? "unknown"}`,
        );
      }

      productId = product.id;

      const createCustomerResponse = await apiFetch("/api/customers", {
        method: "POST",
        body: JSON.stringify({
          name: customerName,
          sapCode,
          scheduleDays: [],
          isActive: true,
          plannedVisits: 6,
        }),
      });

      expect(createCustomerResponse.status).toBe(200);
      const createCustomerBody = await createCustomerResponse.json();
      customerId = createCustomerBody.customer.id;

      const saleResponse = await apiFetch("/api/sales", {
        method: "POST",
        body: JSON.stringify({
          customerId,
          items: [{ productId, quantity: 2 }],
        }),
      });

      expect(saleResponse.status).toBe(200);

      const { todayIso } = getRiyadhDateInfo();
      const { data: sales } = await supabase
        .from("sales")
        .select("id, total_quantity, total_amount, sale_date")
        .eq("customer_id", customerId)
        .eq("sale_date", todayIso);

      expect(sales?.length).toBe(1);
      const sale = sales?.[0];
      expect(sale?.total_quantity).toBe(2);
      expect(Number(sale?.total_amount)).toBeCloseTo(Number(product.price) * 2, 2);

      if (!sale) {
        throw new Error("Sale was not created.");
      }

      const { data: saleItems } = await supabase
        .from("sale_items")
        .select("quantity, unit_price, currency")
        .eq("sale_id", sale.id);

      expect(saleItems?.length).toBe(1);
      expect(saleItems?.[0].quantity).toBe(2);
      expect(Number(saleItems?.[0].unit_price)).toBeCloseTo(
        Number(product.price),
        2,
      );
      expect(saleItems?.[0].currency).toBe(product.currency);

      const duplicateResponse = await apiFetch("/api/sales", {
        method: "POST",
        body: JSON.stringify({
          customerId,
          items: [{ productId, quantity: 1 }],
        }),
      });

      expect(duplicateResponse.status).toBe(409);
    } finally {
      if (customerId) {
        await supabase.from("sales").delete().eq("customer_id", customerId);
        await supabase.from("customers").delete().eq("id", customerId);
      }
      if (productId) {
        await supabase.from("products").delete().eq("id", productId);
      }
    }
  });
});
