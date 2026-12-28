"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CheckCircle2,
  Coffee,
  CreditCard,
  Database,
  ExternalLink,
  HardDrive,
  History,
  LayoutDashboard,
  LogOut,
  Minus,
  Package,
  Plus,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import {
  GRIND_OPTIONS,
  formatIDR,
  type CoffeeBean,
  type GrindOption,
  type WeightOption,
} from "@/data/beans";
import type { PaymentMethod, PosOrder, PosOrderItem } from "@/lib/store";

type PosTab = "register" | "history";
type TierFilter = "All" | "Premium" | "Regular" | "Infused";

interface BeanSelection {
  weight: WeightOption;
  grind: GrindOption;
}

const TIER_FILTERS: TierFilter[] = ["All", "Premium", "Regular", "Infused"];
const PAYMENT_METHODS: PaymentMethod[] = ["Cash", "QRIS", "Transfer", "Card"];
const CASH_PRESETS = [100000, 200000, 500000] as const;

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatGrams(grams: number): string {
  return `${new Intl.NumberFormat("id-ID").format(grams)} g`;
}

function isSameLocalDay(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

function PaymentIcon({ method }: { method: PaymentMethod }) {
  switch (method) {
    case "Cash":
      return <Banknote className="h-4 w-4" />;
    case "QRIS":
      return <QrCode className="h-4 w-4" />;
    case "Transfer":
      return <Wallet className="h-4 w-4" />;
    case "Card":
      return <CreditCard className="h-4 w-4" />;
  }
}

export default function AdminPosPage() {
  const router = useRouter();

  // Session & auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [username, setUsername] = useState<string>("admin");
  const [storageMode, setStorageMode] = useState<"supabase" | "local">("local");

  // Data state
  const [beans, setBeans] = useState<CoffeeBean[]>([]);
  const [orders, setOrders] = useState<PosOrder[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // View state
  const [activeTab, setActiveTab] = useState<PosTab>("register");
  const [orderSourceFilter, setOrderSourceFilter] = useState<"all" | "whatsapp" | "pos">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<TierFilter>("All");
  const [selections, setSelections] = useState<Record<string, BeanSelection>>({});

  // Ticket state
  const [customerName, setCustomerName] = useState("Walk-in Guest");
  const [ticketItems, setTicketItems] = useState<PosOrderItem[]>([]);
  const [discountInput, setDiscountInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [amountPaidInput, setAmountPaidInput] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Receipt modal & toast state
  const [receiptOrder, setReceiptOrder] = useState<PosOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const fetchPosData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [beansRes, ordersRes] = await Promise.all([
        fetch("/api/beans", { cache: "no-store" }),
        fetch("/api/pos/orders", { cache: "no-store" }),
      ]);

      if (!beansRes.ok) {
        throw new Error("Failed to load beans catalog.");
      }
      if (!ordersRes.ok) {
        if (ordersRes.status === 401) {
          router.replace("/admin");
          return;
        }
        throw new Error("Failed to load POS order history.");
      }

      const beansData = (await beansRes.json()) as {
        beans?: CoffeeBean[];
        storageMode?: "supabase" | "local";
      };
      const ordersData = (await ordersRes.json()) as {
        orders?: PosOrder[];
        storageMode?: "supabase" | "local";
      };

      const activeBeans = (beansData.beans ?? []).filter(
        (bean) => bean.isActive !== false
      );
      setBeans(activeBeans);
      setOrders(ordersData.orders ?? []);
      if (beansData.storageMode) {
        setStorageMode(beansData.storageMode);
      } else if (ordersData.storageMode) {
        setStorageMode(ordersData.storageMode);
      }
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Failed to load POS data."
      );
    } finally {
      setLoadingData(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          username?: string | null;
          storageMode?: "supabase" | "local";
        };
        if (cancelled) return;
        if (!data.authenticated) {
          router.replace("/admin");
          return;
        }
        setUsername(data.username || "admin");
        if (data.storageMode) setStorageMode(data.storageMode);
        setAuthChecking(false);
        void fetchPosData();
      } catch {
        if (!cancelled) {
          router.replace("/admin");
        }
      }
    }
    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [router, fetchPosData]);

  // Close receipt modal on Escape
  useEffect(() => {
    if (!receiptOrder) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReceiptOrder(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [receiptOrder]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin");
    }
  };

  const getBeanSelection = useCallback(
    (bean: CoffeeBean): BeanSelection => {
      const existing = selections[bean.id];
      if (existing) return existing;
      const defaultWeight: WeightOption = bean.availableWeights[0] ?? 200;
      return { weight: defaultWeight, grind: "Whole Bean" };
    },
    [selections]
  );

  const updateBeanSelection = (
    bean: CoffeeBean,
    patch: Partial<BeanSelection>
  ) => {
    setSelections((prev) => {
      const current = prev[bean.id] ?? {
        weight: bean.availableWeights[0] ?? 200,
        grind: "Whole Bean" as GrindOption,
      };
      return {
        ...prev,
        [bean.id]: { ...current, ...patch },
      };
    });
  };

  const filteredBeans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beans.filter((bean) => {
      if (tierFilter === "Premium" && bean.tier !== "premium") return false;
      if (tierFilter === "Regular" && bean.tier !== "regular") return false;
      if (tierFilter === "Infused" && bean.series !== "infused") return false;

      if (!q) return true;
      return (
        bean.name.toLowerCase().includes(q) ||
        bean.lotCode.toLowerCase().includes(q) ||
        bean.origin.toLowerCase().includes(q) ||
        bean.region.toLowerCase().includes(q) ||
        bean.tastingNotes.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [beans, searchQuery, tierFilter]);

  const handleAddToTicket = (bean: CoffeeBean) => {
    const { weight, grind } = getBeanSelection(bean);
    const unitPrice = bean.prices[weight] ?? 0;

    setTicketItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.beanId === bean.id &&
          item.weight === weight &&
          item.grind === grind
      );
      if (idx >= 0) {
        return prev.map((item, i) => {
          if (i !== idx) return item;
          const nextQty = item.quantity + 1;
          return {
            ...item,
            quantity: nextQty,
            lineTotal: nextQty * item.unitPrice,
          };
        });
      }
      return [
        ...prev,
        {
          beanId: bean.id,
          beanName: bean.name,
          tier: bean.tier,
          weight,
          grind,
          quantity: 1,
          unitPrice,
          lineTotal: unitPrice,
        },
      ];
    });
    setSubmitError(null);
    showToast(`Added ${bean.name} (${weight}g)`);
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setTicketItems((prev) =>
      prev
        .map((item, i) => {
          if (i !== index) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: nextQty,
            lineTotal: nextQty * item.unitPrice,
          };
        })
        .filter((item): item is PosOrderItem => item !== null)
    );
  };

  const handleRemoveItem = (index: number) => {
    setTicketItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearTicket = () => {
    setTicketItems([]);
    setDiscountInput("");
    setAmountPaidInput("");
    setNotes("");
    setCustomerName("Walk-in Guest");
    setSubmitError(null);
  };

  // Totals computation
  const subtotal = useMemo(
    () => ticketItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [ticketItems]
  );

  const parsedDiscount = Math.max(
    0,
    Math.min(Number(discountInput.replace(/[^\d]/g, "")) || 0, subtotal)
  );
  const total = Math.max(0, subtotal - parsedDiscount);
  const totalBags = useMemo(
    () => ticketItems.reduce((sum, item) => sum + item.quantity, 0),
    [ticketItems]
  );

  const parsedAmountPaid = Math.max(
    0,
    Number(amountPaidInput.replace(/[^\d]/g, "")) || 0
  );
  const cashShortfall =
    paymentMethod === "Cash" && total > 0
      ? Math.max(0, total - parsedAmountPaid)
      : 0;
  const cashChange =
    paymentMethod === "Cash" && parsedAmountPaid >= total
      ? parsedAmountPaid - total
      : 0;

  const canCompleteSale =
    ticketItems.length > 0 &&
    !submitting &&
    (paymentMethod !== "Cash" || parsedAmountPaid >= total);

  const handleCompleteSale = async () => {
    if (!canCompleteSale) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/pos/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim() || "Walk-in Guest",
          paymentMethod,
          discount: parsedDiscount,
          amountPaid: paymentMethod === "Cash" ? parsedAmountPaid : total,
          notes: notes.trim(),
          items: ticketItems,
        }),
      });

      const data = (await res.json()) as { order?: PosOrder; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to complete sale.");
      }

      setReceiptOrder(data.order);
      handleClearTicket();
      await fetchPosData();
      showToast(`Order ${data.order.orderNumber} recorded`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to complete sale."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Today's sales metrics for Order History
  const todayStats = useMemo(() => {
    const now = new Date();
    const todayOrders = orders.filter((order) =>
      isSameLocalDay(order.createdAt, now)
    );
    const revenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const bags = todayOrders.reduce(
      (sum, order) =>
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );
    const grams = todayOrders.reduce(
      (sum, order) =>
        sum +
        order.items.reduce(
          (itemSum, item) => itemSum + item.weight * item.quantity,
          0
        ),
      0
    );
    return {
      count: todayOrders.length,
      revenue,
      bags,
      grams,
    };
  }, [orders]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6EFE6] text-[#231A14]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1C1510] text-[#D4A36A]">
            <Coffee className="h-5 w-5 animate-pulse" />
          </div>
          <p className="font-display text-xl tracking-wide text-[#231A14]">
            Verifying Roastery Session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6EFE6] text-[#231A14]">
      {/* Dark Walnut Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#31251D] bg-[#1C1510] text-[#F3EAE0] print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 text-[#F3EAE0] transition-opacity hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#B8864B]/40 bg-[#261D17] text-[#D4A36A]">
                <Coffee className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-lg font-semibold tracking-wide text-[#F3EAE0]">
                  Other Form
                </p>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C4B3A2]">
                  Roastery POS
                </p>
              </div>
            </Link>

            <span className="hidden h-6 w-px bg-[#31251D] md:block" />

            {/* Nav links */}
            <nav
              aria-label="Admin navigation"
              className="hidden items-center gap-1 md:flex"
            >
              <Link
                href="/admin"
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#C4B3A2] transition-colors hover:bg-[#261D17] hover:text-[#F3EAE0]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Overview
              </Link>
              <Link
                href="/admin/cms"
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#C4B3A2] transition-colors hover:bg-[#261D17] hover:text-[#F3EAE0]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                CMS
              </Link>
              <Link
                href="/admin/pos"
                aria-current="page"
                className="flex items-center gap-1.5 rounded-md bg-[#261D17] px-3 py-1.5 text-xs font-semibold text-[#D4A36A] ring-1 ring-[#B8864B]/40"
              >
                <Receipt className="h-3.5 w-3.5" />
                POS
              </Link>
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#C4B3A2] transition-colors hover:bg-[#261D17] hover:text-[#F3EAE0]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Storefront
              </Link>
            </nav>
          </div>

          {/* Right status badges & logout */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                storageMode === "supabase"
                  ? "border border-emerald-500/30 bg-emerald-950/50 text-emerald-300"
                  : "border border-[#B8864B]/30 bg-[#261D17] text-[#D4A36A]"
              }`}
              title={`Storage mode: ${storageMode}`}
            >
              {storageMode === "supabase" ? (
                <Database className="h-3 w-3" />
              ) : (
                <HardDrive className="h-3 w-3" />
              )}
              {storageMode === "supabase" ? "Supabase" : "Local"}
            </span>

            <span className="hidden items-center gap-1.5 rounded-full border border-[#31251D] bg-[#261D17] px-2.5 py-1 text-[11px] font-medium text-[#F3EAE0] sm:inline-flex">
              <User className="h-3 w-3 text-[#D4A36A]" />
              {username}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#31251D] bg-[#261D17] px-2.5 py-1.5 text-xs font-medium text-[#C4B3A2] transition-colors hover:border-[#B8864B]/50 hover:text-[#F3EAE0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile nav row */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-[#31251D] px-4 py-2 md:hidden">
          <Link
            href="/admin"
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-[#C4B3A2]"
          >
            Overview
          </Link>
          <Link
            href="/admin/cms"
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-[#C4B3A2]"
          >
            CMS
          </Link>
          <Link
            href="/admin/pos"
            className="whitespace-nowrap rounded-md bg-[#261D17] px-2.5 py-1 text-xs font-semibold text-[#D4A36A] ring-1 ring-[#B8864B]/40"
          >
            POS
          </Link>
          <Link
            href="/"
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-[#C4B3A2]"
          >
            Storefront
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 print:hidden">
        {/* Sub-header with view switcher */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#946832]">
              Roastery Counter
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#231A14]">
              Point of Sale
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="POS views"
              className="inline-flex rounded-lg border border-[#D8C9B8] bg-[#EFE5D8] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "register"}
                onClick={() => setActiveTab("register")}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === "register"
                    ? "bg-[#1C1510] text-[#F3EAE0] shadow-xs"
                    : "text-[#5C4A3D] hover:text-[#231A14]"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Cashier Register
                {totalBags > 0 && (
                  <span className="rounded-full bg-[#B8864B] px-1.5 py-0.5 text-[10px] font-bold text-[#1C1510]">
                    {totalBags}
                  </span>
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "history"}
                onClick={() => setActiveTab("history")}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === "history"
                    ? "bg-[#1C1510] text-[#F3EAE0] shadow-xs"
                    : "text-[#5C4A3D] hover:text-[#231A14]"
                }`}
              >
                <History className="h-3.5 w-3.5" />
                Order History
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    activeTab === "history"
                      ? "bg-[#261D17] text-[#D4A36A]"
                      : "bg-[#E2D4C3] text-[#5C4A3D]"
                  }`}
                >
                  {orders.length}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void fetchPosData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8C9B8] bg-[#FAF6F0] px-3 py-2 text-xs font-medium text-[#5C4A3D] transition-colors hover:border-[#B8864B] hover:text-[#231A14] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {dataError && (
          <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {dataError}
          </div>
        )}

        {/* TAB 1: CASHIER REGISTER */}
        {activeTab === "register" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT (7 COLS): BEAN CATALOG */}
            <section className="space-y-4 lg:col-span-7">
              {/* Search & Tier Filter Bar */}
              <div className="rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0] p-4 shadow-xs">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C4A3D]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search bean name, lot code, origin, or notes..."
                      className="w-full rounded-xl border border-[#D8C9B8] bg-[#F6EFE6] py-2.5 pr-9 pl-10 text-sm text-[#231A14] placeholder:text-[#8C7665] focus:border-[#B8864B] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#5C4A3D] hover:bg-[#EFE5D8] hover:text-[#231A14]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {TIER_FILTERS.map((filter) => {
                      const active = tierFilter === filter;
                      return (
                        <button
                          key={filter}
                          type="button"
                          onClick={() => setTierFilter(filter)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#1C1510] text-[#D4A36A]"
                              : "border border-[#D8C9B8] bg-[#EFE5D8]/70 text-[#5C4A3D] hover:border-[#B8864B] hover:text-[#231A14]"
                          }`}
                        >
                          {filter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bean Grid */}
              {loadingData && beans.length === 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-56 animate-pulse rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0]"
                    />
                  ))}
                </div>
              ) : filteredBeans.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D8C9B8] bg-[#FAF6F0] px-6 py-12 text-center">
                  <Coffee className="mx-auto mb-3 h-8 w-8 text-[#B8864B]" />
                  <p className="font-display text-xl font-medium text-[#231A14]">
                    No beans match your filter
                  </p>
                  <p className="mt-1 text-xs text-[#5C4A3D]">
                    Try clearing the search query or switching the tier filter.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredBeans.map((bean) => {
                    const sel = getBeanSelection(bean);
                    const weights =
                      bean.availableWeights.length > 0
                        ? bean.availableWeights
                        : ([200] as WeightOption[]);
                    const activePrice = bean.prices[sel.weight] ?? 0;
                    const stock = bean.stockGrams ?? 0;
                    const isOutOfStock = stock <= 0;
                    const isLowStock = stock > 0 && stock < 500;

                    return (
                      <article
                        key={bean.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0] p-4 shadow-xs transition-colors hover:border-[#B8864B]/70"
                      >
                        <div>
                          {/* Top metadata row */}
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-[#EFE5D8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#5C4A3D]">
                                {bean.lotCode}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                  bean.tier === "premium"
                                    ? "bg-[#1C1510] text-[#D4A36A]"
                                    : "bg-[#E6D9C8] text-[#5C4A3D]"
                                }`}
                              >
                                {bean.tier === "premium" ? "Premium" : "Regular"}
                              </span>
                              {bean.series === "infused" && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#B8864B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7A4B2A]">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Infused
                                </span>
                              )}
                            </div>

                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                isOutOfStock
                                  ? "bg-red-100 text-red-700"
                                  : isLowStock
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-[#EFE5D8] text-[#5C4A3D]"
                              }`}
                            >
                              <Package className="h-3 w-3" />
                              {formatGrams(stock)}
                            </span>
                          </div>

                          {/* Title & origin */}
                          <h2 className="font-display text-xl font-semibold leading-snug text-[#231A14]">
                            {bean.name}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#5C4A3D]">
                            {bean.origin} / {bean.roastLevel}
                          </p>

                          {/* Weight Selector */}
                          <div className="mt-3.5">
                            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                              Weight
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {weights.map((weight) => {
                                const selected = sel.weight === weight;
                                return (
                                  <button
                                    key={weight}
                                    type="button"
                                    onClick={() =>
                                      updateBeanSelection(bean, { weight })
                                    }
                                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                      selected
                                        ? "bg-[#261D17] text-[#D4A36A] ring-1 ring-[#B8864B]"
                                        : "border border-[#D8C9B8] bg-[#F6EFE6] text-[#5C4A3D] hover:border-[#B8864B] hover:text-[#231A14]"
                                    }`}
                                  >
                                    {weight}g
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Grind Selector */}
                          <div className="mt-3">
                            <label
                              htmlFor={`grind-${bean.id}`}
                              className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5C4A3D]"
                            >
                              Grind
                            </label>
                            <select
                              id={`grind-${bean.id}`}
                              value={sel.grind}
                              onChange={(e) =>
                                updateBeanSelection(bean, {
                                  grind: e.target.value as GrindOption,
                                })
                              }
                              className="w-full rounded-lg border border-[#D8C9B8] bg-[#F6EFE6] px-2.5 py-1.5 text-xs font-medium text-[#231A14] focus:border-[#B8864B] focus:outline-none"
                            >
                              {GRIND_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Price & Add Button */}
                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFE5D8] pt-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#5C4A3D]">
                              {sel.weight}g Bag
                            </p>
                            <p className="text-base font-bold text-[#231A14]">
                              {formatIDR(activePrice)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAddToTicket(bean)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1510] px-4 py-2 text-xs font-semibold text-[#F3EAE0] transition-colors hover:bg-[#261D17] hover:text-[#D4A36A]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* RIGHT (5 COLS): STICKY ORDER TICKET PANEL */}
            <aside className="lg:sticky lg:top-20 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#D8C9B8] bg-[#FAF6F0] shadow-sm">
                {/* Ticket Header */}
                <div className="flex items-center justify-between border-b border-[#31251D] bg-[#1C1510] px-5 py-4 text-[#F3EAE0]">
                  <div className="flex items-center gap-2.5">
                    <Receipt className="h-4 w-4 text-[#D4A36A]" />
                    <div>
                      <h2 className="font-display text-lg font-semibold leading-none">
                        Order Ticket
                      </h2>
                      <p className="mt-1 text-[11px] text-[#C4B3A2]">
                        {totalBags} {totalBags === 1 ? "bag" : "bags"} selected
                      </p>
                    </div>
                  </div>
                  {ticketItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearTicket}
                      className="rounded-md border border-[#31251D] bg-[#261D17] px-2.5 py-1 text-[11px] font-medium text-[#C4B3A2] transition-colors hover:border-[#B8864B]/50 hover:text-[#F3EAE0]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-4 p-5">
                  {/* Customer Name */}
                  <div>
                    <label
                      htmlFor="pos-customer-name"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]"
                    >
                      Customer Name
                    </label>
                    <input
                      id="pos-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Walk-in Guest"
                      className="w-full rounded-xl border border-[#D8C9B8] bg-[#F6EFE6] px-3.5 py-2 text-sm text-[#231A14] placeholder:text-[#8C7665] focus:border-[#B8864B] focus:outline-none"
                    />
                  </div>

                  {/* Line Items */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                        Items
                      </span>
                      <span className="text-[11px] text-[#5C4A3D]">
                        {ticketItems.length} line
                        {ticketItems.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    {ticketItems.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#D8C9B8] bg-[#F6EFE6]/70 px-4 py-8 text-center">
                        <ShoppingBag className="mx-auto mb-2 h-6 w-6 text-[#B8864B]/70" />
                        <p className="text-sm font-medium text-[#231A14]">
                          Ticket is empty
                        </p>
                        <p className="mt-0.5 text-xs text-[#5C4A3D]">
                          Select beans from the catalog to build an order.
                        </p>
                      </div>
                    ) : (
                      <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                        {ticketItems.map((item, idx) => (
                          <li
                            key={`${item.beanId}-${item.weight}-${item.grind}`}
                            className="rounded-xl border border-[#E2D4C3] bg-[#F6EFE6] p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#231A14]">
                                  {item.beanName}
                                </p>
                                <p className="text-[11px] text-[#5C4A3D]">
                                  {item.weight}g / {item.grind}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                aria-label={`Remove ${item.beanName}`}
                                className="rounded-md p-1 text-[#8C7665] transition-colors hover:bg-[#EFE5D8] hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center gap-1 rounded-lg border border-[#D8C9B8] bg-[#FAF6F0] p-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(idx, -1)}
                                  aria-label="Decrease quantity"
                                  className="flex h-6 w-6 items-center justify-center rounded-md text-[#5C4A3D] transition-colors hover:bg-[#EFE5D8] hover:text-[#231A14]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[24px] text-center text-xs font-bold text-[#231A14]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(idx, 1)}
                                  aria-label="Increase quantity"
                                  className="flex h-6 w-6 items-center justify-center rounded-md text-[#5C4A3D] transition-colors hover:bg-[#EFE5D8] hover:text-[#231A14]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <div className="text-right">
                                <p className="text-xs font-bold text-[#231A14]">
                                  {formatIDR(item.lineTotal)}
                                </p>
                                {item.quantity > 1 && (
                                  <p className="text-[10px] text-[#5C4A3D]">
                                    {formatIDR(item.unitPrice)} each
                                  </p>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Discount Input */}
                  <div className="grid grid-cols-1 gap-3 border-t border-[#E2D4C3] pt-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pos-discount"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]"
                      >
                        Discount (IDR)
                      </label>
                      <input
                        id="pos-discount"
                        type="number"
                        min={0}
                        step={1000}
                        value={discountInput}
                        onChange={(e) => setDiscountInput(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-[#D8C9B8] bg-[#F6EFE6] px-3 py-2 text-sm text-[#231A14] placeholder:text-[#8C7665] focus:border-[#B8864B] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col justify-end rounded-xl bg-[#EFE5D8] px-3.5 py-2 text-right">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                        Total Due
                      </span>
                      <span className="font-display text-2xl font-bold leading-tight text-[#231A14]">
                        {formatIDR(total)}
                      </span>
                    </div>
                  </div>

                  {/* Subtotal / Discount Breakdown */}
                  {parsedDiscount > 0 && (
                    <div className="flex items-center justify-between text-xs text-[#5C4A3D]">
                      <span>Subtotal: {formatIDR(subtotal)}</span>
                      <span className="font-semibold text-[#7A4B2A]">
                        Discount: -{formatIDR(parsedDiscount)}
                      </span>
                    </div>
                  )}

                  {/* Payment Method */}
                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                      Payment Method
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {PAYMENT_METHODS.map((method) => {
                        const active = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                              active
                                ? "border-[#B8864B] bg-[#1C1510] text-[#D4A36A]"
                                : "border-[#D8C9B8] bg-[#F6EFE6] text-[#5C4A3D] hover:border-[#B8864B] hover:text-[#231A14]"
                            }`}
                          >
                            <PaymentIcon method={method} />
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cash Drawer Section */}
                  {paymentMethod === "Cash" && (
                    <div className="space-y-2.5 rounded-xl border border-[#E2D4C3] bg-[#EFE5D8]/70 p-3.5">
                      <div>
                        <label
                          htmlFor="pos-amount-paid"
                          className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]"
                        >
                          Amount Paid (IDR)
                        </label>
                        <input
                          id="pos-amount-paid"
                          type="number"
                          min={0}
                          step={1000}
                          value={amountPaidInput}
                          onChange={(e) => setAmountPaidInput(e.target.value)}
                          placeholder={total > 0 ? String(total) : "0"}
                          className="w-full rounded-xl border border-[#D8C9B8] bg-[#FAF6F0] px-3 py-2 text-sm font-semibold text-[#231A14] placeholder:text-[#8C7665] focus:border-[#B8864B] focus:outline-none"
                        />
                      </div>

                      {/* Quick Cash Presets */}
                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAmountPaidInput(String(total))}
                          disabled={total <= 0}
                          className="rounded-lg border border-[#B8864B]/50 bg-[#FAF6F0] px-2 py-1.5 text-[11px] font-semibold text-[#7A4B2A] transition-colors hover:bg-[#1C1510] hover:text-[#D4A36A] disabled:opacity-50"
                        >
                          Exact
                        </button>
                        {CASH_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setAmountPaidInput(String(preset))}
                            className="rounded-lg border border-[#D8C9B8] bg-[#FAF6F0] px-2 py-1.5 text-[11px] font-semibold text-[#231A14] transition-colors hover:border-[#B8864B] hover:bg-[#1C1510] hover:text-[#D4A36A]"
                          >
                            {preset / 1000}k
                          </button>
                        ))}
                      </div>

                      {/* Change / Shortfall display */}
                      <div className="flex items-center justify-between border-t border-[#D8C9B8] pt-2 text-xs">
                        <span className="font-medium text-[#5C4A3D]">
                          {cashShortfall > 0 ? "Remaining Due" : "Change"}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            cashShortfall > 0
                              ? "text-red-700"
                              : "text-emerald-800"
                          }`}
                        >
                          {cashShortfall > 0
                            ? formatIDR(cashShortfall)
                            : formatIDR(cashChange)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Optional Notes */}
                  <div>
                    <label
                      htmlFor="pos-notes"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]"
                    >
                      Notes (Optional)
                    </label>
                    <input
                      id="pos-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Split into two 100g pouches, gift note..."
                      className="w-full rounded-xl border border-[#D8C9B8] bg-[#F6EFE6] px-3.5 py-2 text-xs text-[#231A14] placeholder:text-[#8C7665] focus:border-[#B8864B] focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {submitError}
                    </div>
                  )}

                  {/* Complete Sale Button */}
                  <button
                    type="button"
                    onClick={() => void handleCompleteSale()}
                    disabled={!canCompleteSale}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8864B] px-5 py-3.5 text-sm font-bold text-[#1C1510] shadow-xs transition-colors hover:bg-[#D4A36A] disabled:bg-[#D8C9B8] disabled:text-[#8C7665]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submitting
                      ? "Processing Sale..."
                      : `Complete Sale${total > 0 ? ` (${formatIDR(total)})` : ""}`}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* TAB 2: ORDER HISTORY */
          <section className="space-y-6">
            {/* Today's Sales Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#31251D] bg-[#1C1510] p-5 text-[#F3EAE0]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4A36A]">
                  Today&apos;s Total Sales
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#F3EAE0]">
                  {formatIDR(todayStats.revenue)}
                </p>
                <p className="mt-1 text-xs text-[#C4B3A2]">
                  {todayStats.count} completed{" "}
                  {todayStats.count === 1 ? "order" : "orders"} today
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C4A3D]">
                  Today&apos;s Volume
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#231A14]">
                  {formatGrams(todayStats.grams)}
                </p>
                <p className="mt-1 text-xs text-[#5C4A3D]">
                  Across {todayStats.bags}{" "}
                  {todayStats.bags === 1 ? "bag" : "bags"} roasted beans
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C4A3D]">
                  Recent Orders Logged
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#231A14]">
                  {orders.length}
                </p>
                <p className="mt-1 text-xs text-[#5C4A3D]">
                  {
                    orders.filter(
                      (o) => o.createdBy === "WhatsApp Web" || o.orderNumber.startsWith("WA-")
                    ).length
                  }{" "}
                  from WhatsApp &middot;{" "}
                  {
                    orders.filter(
                      (o) => o.createdBy !== "WhatsApp Web" && !o.orderNumber.startsWith("WA-")
                    ).length
                  }{" "}
                  from POS Kasir
                </p>
              </div>
            </div>

            {/* Orders Table / List */}
            <div className="overflow-hidden rounded-2xl border border-[#E2D4C3] bg-[#FAF6F0] shadow-xs">
              <div className="flex flex-col justify-between gap-3 border-b border-[#E2D4C3] px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#231A14]">
                    Recent Transactions
                  </h2>
                  <p className="text-xs text-[#5C4A3D]">
                    Includes both walk-in POS sales and incoming customer WhatsApp orders.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: "All Orders" },
                      { id: "whatsapp", label: "WhatsApp Orders" },
                      { id: "pos", label: "POS Kasir" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOrderSourceFilter(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        orderSourceFilter === tab.id
                          ? "bg-[#1C1510] text-[#F3EAE0]"
                          : "border border-[#D8C9B8] bg-[#F6EFE6] text-[#5C4A3D] hover:border-[#B8864B] hover:text-[#231A14]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {orders.filter((order) => {
                const isWa =
                  order.createdBy === "WhatsApp Web" ||
                  order.orderNumber.startsWith("WA-");
                if (orderSourceFilter === "whatsapp") return isWa;
                if (orderSourceFilter === "pos") return !isWa;
                return true;
              }).length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Receipt className="mx-auto mb-3 h-8 w-8 text-[#B8864B]" />
                  <p className="font-display text-xl font-medium text-[#231A14]">
                    No orders found
                  </p>
                  <p className="mt-1 text-xs text-[#5C4A3D]">
                    Completed POS sales and incoming WhatsApp customer orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-[#E2D4C3] bg-[#EFE5D8] text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                      <tr>
                        <th className="px-5 py-3">Order</th>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-5 py-3">Items</th>
                        <th className="px-5 py-3">Payment</th>
                        <th className="px-5 py-3 text-right">Total</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE5D8]">
                      {orders
                        .filter((order) => {
                          const isWa =
                            order.createdBy === "WhatsApp Web" ||
                            order.orderNumber.startsWith("WA-");
                          if (orderSourceFilter === "whatsapp") return isWa;
                          if (orderSourceFilter === "pos") return !isWa;
                          return true;
                        })
                        .map((order) => {
                          const isWa =
                            order.createdBy === "WhatsApp Web" ||
                            order.orderNumber.startsWith("WA-");
                          return (
                        <tr
                          key={order.id}
                          className="transition-colors hover:bg-[#F6EFE6]"
                        >
                          <td className="px-5 py-3.5 align-top">
                            <div className="flex items-center gap-2">
                              <p className="font-mono text-xs font-semibold text-[#231A14]">
                                {order.orderNumber}
                              </p>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  isWa
                                    ? "bg-emerald-900/15 text-emerald-900"
                                    : "bg-[#B8864B]/20 text-[#7A4B2A]"
                                }`}
                              >
                                {isWa ? "WhatsApp" : "POS"}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#5C4A3D]">
                              {formatDateTime(order.createdAt)}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 align-top">
                            <p className="font-medium text-[#231A14]">
                              {order.customerName}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#5C4A3D]">
                              Cashier: {order.createdBy}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 align-top">
                            <ul className="space-y-0.5 text-xs text-[#231A14]">
                              {order.items.map((item, i) => (
                                <li key={`${order.id}-${i}`}>
                                  <span className="font-semibold">
                                    {item.quantity}x
                                  </span>{" "}
                                  {item.beanName}{" "}
                                  <span className="text-[#5C4A3D]">
                                    ({item.weight}g, {item.grind})
                                  </span>
                                </li>
                              ))}
                            </ul>
                            {order.notes && (
                              <p className="mt-1 text-[11px] italic text-[#7A4B2A]">
                                Note: {order.notes}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3.5 align-top">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C9B8] bg-[#EFE5D8] px-2.5 py-0.5 text-xs font-medium text-[#231A14]">
                              <PaymentIcon method={order.paymentMethod} />
                              {order.paymentMethod}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right align-top">
                            <p className="font-bold text-[#231A14]">
                              {formatIDR(order.total)}
                            </p>
                            {order.discount > 0 && (
                              <p className="text-[11px] text-[#7A4B2A]">
                                Disc -{formatIDR(order.discount)}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right align-top">
                            <button
                              type="button"
                              onClick={() => setReceiptOrder(order)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8C9B8] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#231A14] transition-colors hover:border-[#B8864B] hover:bg-[#1C1510] hover:text-[#D4A36A]"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Receipt
                            </button>
                          </td>
                        </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* RECEIPT MODAL (Printable) */}
      {receiptOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/70 p-4 backdrop-blur-xs print:static print:block print:bg-white print:p-0"
        >
          <div className="animate-modal-rise w-full max-w-md overflow-hidden rounded-2xl border border-[#D8C9B8] bg-[#FAF6F0] text-[#231A14] shadow-2xl print:max-w-none print:rounded-none print:border-none print:bg-white print:shadow-none">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#31251D] bg-[#1C1510] px-5 py-4 text-[#F3EAE0] print:border-b print:border-neutral-300 print:bg-white print:text-black">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4A36A] print:text-neutral-600">
                  Other Form Coffee Roastery
                </p>
                <p className="mt-0.5 text-[11px] text-[#C4B3A2] print:text-neutral-600">
                  Jl. Neglawarna No.20 Komplek Neglasari 1, Pasanggrahan, Ujung Berung
                </p>
                <p className="text-[11px] text-[#C4B3A2] print:text-neutral-600">
                  WhatsApp: +62 877-7791-3577
                </p>
                <h2
                  id="receipt-modal-title"
                  className="font-display mt-1 text-xl font-semibold"
                >
                  Official POS Receipt
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                aria-label="Close receipt"
                className="rounded-lg p-1.5 text-[#C4B3A2] transition-colors hover:bg-[#261D17] hover:text-[#F3EAE0] print:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Receipt Body */}
            <div className="max-h-[75vh] space-y-4 overflow-y-auto p-5 print:max-h-none print:overflow-visible">
              {/* Order metadata */}
              <div className="space-y-1.5 rounded-xl border border-[#E2D4C3] bg-[#F6EFE6] p-3.5 text-xs print:border-neutral-300 print:bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C4A3D]">Order Number</span>
                  <span className="font-mono font-bold text-[#231A14]">
                    {receiptOrder.orderNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C4A3D]">Timestamp</span>
                  <span className="font-medium text-[#231A14]">
                    {formatDateTime(receiptOrder.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C4A3D]">Customer</span>
                  <span className="font-medium text-[#231A14]">
                    {receiptOrder.customerName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C4A3D]">Cashier</span>
                  <span className="font-medium text-[#231A14]">
                    {receiptOrder.createdBy}
                  </span>
                </div>
              </div>

              {/* Itemized List */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                  Itemized Summary
                </p>
                <ul className="divide-y divide-[#E2D4C3] border-y border-[#E2D4C3] print:divide-neutral-300 print:border-neutral-300">
                  {receiptOrder.items.map((item, idx) => (
                    <li
                      key={`${receiptOrder.id}-line-${idx}`}
                      className="flex items-start justify-between gap-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#231A14]">
                          {item.beanName}
                        </p>
                        <p className="text-[11px] text-[#5C4A3D]">
                          {item.weight}g / {item.grind}
                        </p>
                        <p className="text-[11px] text-[#5C4A3D]">
                          {item.quantity} x {formatIDR(item.unitPrice)}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-[#231A14]">
                        {formatIDR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Summary */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[#5C4A3D]">
                  <span>Subtotal</span>
                  <span>{formatIDR(receiptOrder.subtotal)}</span>
                </div>
                {receiptOrder.discount > 0 && (
                  <div className="flex items-center justify-between text-[#7A4B2A]">
                    <span>Discount</span>
                    <span>-{formatIDR(receiptOrder.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-[#D8C9B8] pt-2 text-base font-bold text-[#231A14] print:border-neutral-300">
                  <span>Total</span>
                  <span>{formatIDR(receiptOrder.total)}</span>
                </div>
                <div className="flex items-center justify-between pt-1 text-[#5C4A3D]">
                  <span>Payment Method</span>
                  <span className="font-semibold text-[#231A14]">
                    {receiptOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#5C4A3D]">
                  <span>Amount Paid</span>
                  <span className="font-medium text-[#231A14]">
                    {formatIDR(receiptOrder.amountPaid)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#5C4A3D]">
                  <span>Change</span>
                  <span className="font-bold text-emerald-800 print:text-black">
                    {formatIDR(receiptOrder.changeAmount)}
                  </span>
                </div>
              </div>

              {receiptOrder.notes && (
                <div className="rounded-lg bg-[#EFE5D8] px-3 py-2 text-xs text-[#5C4A3D] print:bg-neutral-100">
                  <span className="font-semibold text-[#231A14]">Notes: </span>
                  {receiptOrder.notes}
                </div>
              )}

              <p className="pt-2 text-center text-[11px] text-[#5C4A3D]">
                Thank you for brewing with Other Form Coffee Roastery.
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center gap-2 border-t border-[#E2D4C3] bg-[#EFE5D8] px-5 py-3.5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1C1510] px-4 py-2.5 text-xs font-semibold text-[#F3EAE0] transition-colors hover:bg-[#261D17] hover:text-[#D4A36A]"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="rounded-xl border border-[#D8C9B8] bg-[#FAF6F0] px-4 py-2.5 text-xs font-semibold text-[#231A14] transition-colors hover:border-[#B8864B]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMessage && (
        <div
          role="status"
          className="animate-toast-up fixed right-5 bottom-5 z-40 rounded-xl border border-[#B8864B]/50 bg-[#1C1510] px-4 py-2.5 text-xs font-medium text-[#F3EAE0] shadow-lg print:hidden"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
