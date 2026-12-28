"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Coffee,
  Eye,
  EyeOff,
  HardDrive,
  Loader2,
  Lock,
  Package,
  Receipt,
  RefreshCw,
  Store,
  Wallet,
} from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import { formatIDR, type CoffeeBean } from "@/data/beans";
import type { PosOrder } from "@/lib/store";

interface SessionState {
  authenticated: boolean;
  username: string | null;
  storageMode: "supabase" | "local";
}

export default function AdminPortalPage() {
  const [session, setSession] = useState<SessionState | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Dashboard metrics state
  const [beans, setBeans] = useState<CoffeeBean[]>([]);
  const [orders, setOrders] = useState<PosOrder[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    setSessionError(null);
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Could not verify admin session.");
      }
      const data = (await res.json()) as SessionState;
      setSession(data);
    } catch (err) {
      setSessionError(
        err instanceof Error ? err.message : "Failed to connect to admin service."
      );
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingMetrics(true);
    setMetricsError(null);
    try {
      const [beansRes, ordersRes] = await Promise.all([
        fetch("/api/beans?all=1", { cache: "no-store" }),
        fetch("/api/pos/orders", { cache: "no-store" }),
      ]);

      if (!beansRes.ok || !ordersRes.ok) {
        throw new Error("Unable to load operations summary.");
      }

      const beansJson = (await beansRes.json()) as { beans: CoffeeBean[] };
      const ordersJson = (await ordersRes.json()) as { orders: PosOrder[] };

      setBeans(Array.isArray(beansJson.beans) ? beansJson.beans : []);
      setOrders(Array.isArray(ordersJson.orders) ? ordersJson.orders : []);
    } catch (err) {
      setMetricsError(
        err instanceof Error ? err.message : "Failed to load dashboard data."
      );
    } finally {
      setLoadingMetrics(false);
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (session?.authenticated) {
      void loadDashboardData();
    }
  }, [session?.authenticated, loadDashboardData]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setLoginError("Please enter both your username and password.");
      return;
    }

    setSubmitting(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        username?: string;
      };

      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials. Please try again.");
        setSubmitting(false);
        return;
      }

      setPassword("");
      setSubmitting(false);
      await loadSession();
    } catch {
      setLoginError("Network error while signing in. Please try again.");
      setSubmitting(false);
    }
  }

  // Initial session check loading view
  if (!session && !sessionError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#1C1510] px-4 text-[#F3EAE0]">
        <div className="flex items-center gap-3 text-sm text-[#C4B3A2]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D4A36A]" aria-hidden="true" />
          <span>Checking roastery session...</span>
        </div>
      </main>
    );
  }

  if (sessionError && !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#1C1510] px-4 text-[#F3EAE0]">
        <div className="w-full max-w-md rounded-xl border border-[#3A2C22] bg-[#261D17] p-6 text-center">
          <p className="text-sm text-amber-200">{sessionError}</p>
          <button
            type="button"
            onClick={() => void loadSession()}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#B8864B] px-4 py-2 text-sm font-medium text-[#1C1510] transition-colors hover:bg-[#D4A36A]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </main>
    );
  }

  // Unauthenticated: Warm-woody Login Screen
  if (!session?.authenticated) {
    return (
      <main className="walnut-grain flex min-h-screen flex-col items-center justify-center bg-[#1C1510] px-4 py-12 text-[#F3EAE0]">
        <div className="w-full max-w-md rounded-2xl border border-[#3A2C22] bg-[#261D17] p-8 shadow-2xl shadow-black/40">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#B8864B]/40 bg-[#1C1510] text-[#D4A36A]">
              <Coffee className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#D4A36A]">
              Other Form Roastery
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F3EAE0]">
              Admin Portal
            </h1>
            <p className="mt-2 text-sm text-[#C4B3A2]">
              Sign in to manage bean lots, inventory, and counter sales.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#C4B3A2]"
              >
                Username
              </label>
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-lg border border-[#3E2F25] bg-[#1C1510] px-3.5 py-2.5 text-sm text-[#F3EAE0] placeholder-[#7A685B] transition-colors focus:border-[#D4A36A] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/40"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#C4B3A2]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-[#3E2F25] bg-[#1C1510] py-2.5 pl-3.5 pr-10 text-sm text-[#F3EAE0] placeholder-[#7A685B] transition-colors focus:border-[#D4A36A] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#C4B3A2] hover:text-[#F3EAE0]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-sm text-red-200"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                  aria-hidden="true"
                />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B8864B] px-4 py-2.5 text-sm font-semibold text-[#1C1510] transition-colors hover:bg-[#D4A36A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A36A] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#3A2C22] pt-5 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#C4B3A2] transition-colors hover:text-[#D4A36A]"
            >
              Return to Public Storefront
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Authenticated: Operations Dashboard
  const totalBeans = beans.length;
  const premiumCount = beans.filter((b) => b.tier === "premium").length;
  const regularCount = beans.filter((b) => b.tier === "regular").length;
  const activeCount = beans.filter((b) => b.isActive !== false).length;
  const lowStockBeans = beans.filter((b) => (b.stockGrams ?? 0) < 1000);
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);

  return (
    <div className="min-h-screen bg-[#F6EFE6] text-[#231A14]">
      <AdminNav
        username={session.username ?? "Admin"}
        storageMode={session.storageMode}
        onLogout={() =>
          setSession({
            authenticated: false,
            username: null,
            storageMode: session.storageMode,
          })
        }
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#946832]">
              Roastery Operations
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#231A14] sm:text-4xl">
              Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#5C4A3D]">
              Overview of current bean lots, stock health, and counter sales activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboardData()}
            disabled={loadingMetrics}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[#D8C8B6] bg-[#FAF6F0] px-3.5 py-2 text-xs font-medium text-[#231A14] transition-colors hover:border-[#B8864B] hover:bg-[#EFE5D8] disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#946832] ${loadingMetrics ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Storage Mode Banner */}
        {session.storageMode === "local" && (
          <div
            role="status"
            className="mt-6 flex flex-col gap-2 rounded-xl border border-amber-700/25 bg-amber-50/90 px-4 py-3.5 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <HardDrive
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-amber-950">
                  Running in Local Fallback Mode
                </p>
                <p className="mt-0.5 text-xs text-amber-900/90">
                  Data is currently saved to local JSON storage. To enable Supabase persistence,
                  paste your Supabase URL and keys in{" "}
                  <code className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-[11px]">
                    .env.local
                  </code>{" "}
                  and run{" "}
                  <code className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-[11px]">
                    supabase/schema.sql
                  </code>
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {metricsError && (
          <div
            role="alert"
            className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            <span>{metricsError}</span>
            <button
              type="button"
              onClick={() => void loadDashboardData()}
              className="rounded-md bg-red-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section aria-label="Operations summary" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5C4A3D]">
                Total Beans
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFE5D8] text-[#946832]">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-semibold text-[#231A14]">
              {loadingMetrics ? "..." : totalBeans}
            </p>
            <p className="mt-1.5 text-xs text-[#5C4A3D]">
              {premiumCount} Premium Reserve, {regularCount} Regular ({activeCount} active)
            </p>
          </div>

          <div
            className={`rounded-xl border p-5 shadow-xs ${
              lowStockBeans.length > 0
                ? "border-amber-700/35 bg-amber-50/60"
                : "border-[#DFD2C3] bg-[#FAF6F0]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5C4A3D]">
                Low Stock Alert
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  lowStockBeans.length > 0
                    ? "bg-amber-200/70 text-amber-900"
                    : "bg-[#EFE5D8] text-[#946832]"
                }`}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-semibold text-[#231A14]">
              {loadingMetrics ? "..." : lowStockBeans.length}
            </p>
            <p className="mt-1.5 text-xs text-[#5C4A3D]">
              {lowStockBeans.length === 0
                ? "All lots are above 1,000g."
                : `Under 1,000g: ${lowStockBeans
                    .slice(0, 2)
                    .map((b) => b.lotCode)
                    .join(", ")}${lowStockBeans.length > 2 ? ` +${lowStockBeans.length - 2} more` : ""}`}
            </p>
          </div>

          <div className="rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5C4A3D]">
                Total POS Orders
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFE5D8] text-[#946832]">
                <Receipt className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-semibold text-[#231A14]">
              {loadingMetrics ? "..." : totalOrders}
            </p>
            <p className="mt-1.5 text-xs text-[#5C4A3D]">
              Recorded counter transactions
            </p>
          </div>

          <div className="rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5C4A3D]">
                Total Revenue
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFE5D8] text-[#946832]">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-semibold text-[#231A14]">
              {loadingMetrics ? "..." : formatIDR(totalRevenue)}
            </p>
            <p className="mt-1.5 text-xs text-[#5C4A3D]">
              Net POS sales across recorded orders
            </p>
          </div>
        </section>

        {/* Workspace Links */}
        <section aria-label="Admin workspaces" className="mt-8 grid gap-6 md:grid-cols-2">
          <Link
            href="/admin/cms"
            className="group flex flex-col justify-between rounded-2xl border border-[#D8C8B6] bg-[#FAF6F0] p-6 transition-all hover:border-[#B8864B] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1510] text-[#D4A36A]">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-[#D8C8B6] bg-[#EFE5D8] px-3 py-1 text-xs font-medium text-[#5C4A3D]">
                  Inventory &amp; Lots
                </span>
              </div>
              <h2 className="font-display mt-5 text-2xl font-semibold text-[#231A14]">
                Catalogue CMS
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4A3D]">
                Add new micro-lots, update roast profiles and tasting notes, set 100g/200g/500g
                pricing, adjust stock grams, and toggle storefront visibility.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#946832] transition-colors group-hover:text-[#231A14]">
              <span>Open Catalogue CMS</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            href="/admin/pos"
            className="group flex flex-col justify-between rounded-2xl border border-[#3A2C22] bg-[#1C1510] p-6 text-[#F3EAE0] transition-all hover:border-[#D4A36A] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#B8864B]/40 bg-[#261D17] text-[#D4A36A]">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-[#3A2C22] bg-[#261D17] px-3 py-1 text-xs font-medium text-[#C4B3A2]">
                  Counter Checkout
                </span>
              </div>
              <h2 className="font-display mt-5 text-2xl font-semibold text-[#F3EAE0]">
                Roastery POS
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C4B3A2]">
                Ring up walk-in bean purchases, select bag weights and grind sizes, record Cash,
                QRIS, Transfer, or Card payments, and deduct stock automatically.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#D4A36A] transition-colors group-hover:text-[#F3EAE0]">
              <span>Open Roastery POS</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}
