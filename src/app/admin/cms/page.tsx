"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import { BrandLogoManager } from "@/components/admin/BrandLogoManager";
import {
  formatIDR,
  type BeanSeries,
  type BeanTier,
  type CoffeeBean,
  type RoastLevel,
  type WeightOption,
} from "@/data/beans";

interface SessionState {
  authenticated: boolean;
  username: string | null;
  storageMode: "supabase" | "local";
}

type FilterKey = "all" | "premium" | "regular" | "infused";

const PRESET_IMAGES = [
  { label: "Premium Reserve", value: "/images/premium-reserve.jpg" },
  { label: "Infused Botanical", value: "/images/infused-botanical.jpg" },
  { label: "Roast Craft", value: "/images/roast-craft.jpg" },
  { label: "Hero Roastery", value: "/images/hero-roastery.jpg" },
] as const;

const ROAST_LEVELS: RoastLevel[] = ["Light", "Light-Medium", "Medium", "Medium-Dark"];
const WEIGHT_OPTIONS: WeightOption[] = [100, 200, 500];
const AVAILABILITY_OPTIONS: CoffeeBean["availability"][] = [
  "Limited Micro-Lot",
  "Seasonal Harvest",
  "House Staple",
];

interface BeanFormState {
  lotCode: string;
  name: string;
  origin: string;
  region: string;
  altitude: string;
  varietal: string;
  process: string;
  roastLevel: RoastLevel;
  tier: BeanTier;
  series: BeanSeries;
  infusionNote: string;
  tastingNotesText: string;
  story: string;
  recommendedFor: string;
  imageMode: "preset" | "custom";
  imagePreset: string;
  imageCustom: string;
  price100: string;
  price200: string;
  price500: string;
  availableWeights: WeightOption[];
  availability: CoffeeBean["availability"];
  stockGrams: string;
  isActive: boolean;
}

function createEmptyForm(): BeanFormState {
  return {
    lotCode: "",
    name: "",
    origin: "",
    region: "",
    altitude: "1,500 masl",
    varietal: "",
    process: "Washed",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    infusionNote: "",
    tastingNotesText: "",
    story: "",
    recommendedFor: "Pour Over, Espresso",
    imageMode: "preset",
    imagePreset: "/images/roast-craft.jpg",
    imageCustom: "",
    price100: "90000",
    price200: "165000",
    price500: "390000",
    availableWeights: [200, 500],
    availability: "House Staple",
    stockGrams: "5000",
    isActive: true,
  };
}

function beanToForm(bean: CoffeeBean): BeanFormState {
  const isPreset = PRESET_IMAGES.some((item) => item.value === bean.image);
  return {
    lotCode: bean.lotCode,
    name: bean.name,
    origin: bean.origin,
    region: bean.region,
    altitude: bean.altitude,
    varietal: bean.varietal,
    process: bean.process,
    roastLevel: bean.roastLevel,
    tier: bean.tier,
    series: bean.series,
    infusionNote: bean.infusionNote ?? "",
    tastingNotesText: bean.tastingNotes.join(", "),
    story: bean.story,
    recommendedFor: bean.recommendedFor,
    imageMode: isPreset ? "preset" : "custom",
    imagePreset: isPreset ? bean.image : "/images/roast-craft.jpg",
    imageCustom: isPreset ? "" : bean.image,
    price100: String(bean.prices[100] ?? 0),
    price200: String(bean.prices[200] ?? 0),
    price500: String(bean.prices[500] ?? 0),
    availableWeights:
      bean.availableWeights.length > 0 ? [...bean.availableWeights] : [200, 500],
    availability: bean.availability,
    stockGrams: String(bean.stockGrams ?? 5000),
    isActive: bean.isActive !== false,
  };
}

export default function AdminCmsPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [beans, setBeans] = useState<CoffeeBean[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKey, setFilterKey] = useState<FilterKey>("all");

  // Row action states
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingBean, setDeletingBean] = useState<CoffeeBean | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBean, setEditingBean] = useState<CoffeeBean | null>(null);
  const [form, setForm] = useState<BeanFormState>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchBeans = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/beans?all=1", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load bean catalogue.");
      }
      const data = (await res.json()) as { beans: CoffeeBean[] };
      setBeans(Array.isArray(data.beans) ? data.beans : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load beans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await res.json()) as SessionState;
        if (!active) return;
        if (!data.authenticated) {
          router.replace("/admin");
          return;
        }
        setSession(data);
        await fetchBeans();
      } catch {
        if (!active) return;
        router.replace("/admin");
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [router, fetchBeans]);

  // Dismiss modal on Escape
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (modalOpen && !saving) setModalOpen(false);
        if (deletingBean && !deletingBusy) setDeletingBean(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving, deletingBean, deletingBusy]);

  // Auto-clear notice banner
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredBeans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beans.filter((bean) => {
      if (filterKey === "premium" && bean.tier !== "premium") return false;
      if (filterKey === "regular" && bean.tier !== "regular") return false;
      if (filterKey === "infused" && bean.series !== "infused") return false;
      if (!q) return true;
      const haystack = [
        bean.lotCode,
        bean.name,
        bean.origin,
        bean.region,
        bean.varietal,
        bean.process,
        ...bean.tastingNotes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [beans, searchQuery, filterKey]);

  function openCreateModal() {
    setEditingBean(null);
    setForm(createEmptyForm());
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(bean: CoffeeBean) {
    setEditingBean(bean);
    setForm(beanToForm(bean));
    setFormError(null);
    setModalOpen(true);
  }

  function toggleWeight(weight: WeightOption) {
    setForm((prev) => {
      const exists = prev.availableWeights.includes(weight);
      const next = exists
        ? prev.availableWeights.filter((w) => w !== weight)
        : [...prev.availableWeights, weight].sort((a, b) => a - b);
      return { ...prev, availableWeights: next as WeightOption[] };
    });
  }

  async function handleSaveBean(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    if (!form.lotCode.trim() || !form.name.trim() || !form.origin.trim()) {
      setFormError("Lot code, bean name, and origin are required.");
      return;
    }

    if (form.availableWeights.length === 0) {
      setFormError("Select at least one available bag weight (100g, 200g, or 500g).");
      return;
    }

    const p100 = Math.max(0, Number(form.price100) || 0);
    const p200 = Math.max(0, Number(form.price200) || 0);
    const p500 = Math.max(0, Number(form.price500) || 0);
    const stockGrams = Math.max(0, Math.round(Number(form.stockGrams) || 0));

    const imageUrl =
      form.imageMode === "custom"
        ? form.imageCustom.trim() || "/images/roast-craft.jpg"
        : form.imagePreset;

    const tastingNotes = form.tastingNotesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Partial<CoffeeBean> = {
      lotCode: form.lotCode.trim().toUpperCase(),
      name: form.name.trim(),
      origin: form.origin.trim(),
      region: form.region.trim() || form.origin.trim(),
      altitude: form.altitude.trim() || "1,500 masl",
      varietal: form.varietal.trim() || "Mixed Varietal",
      process: form.process.trim() || "Washed",
      roastLevel: form.roastLevel,
      tier: form.tier,
      series: form.series,
      infusionNote:
        form.series === "infused" && form.infusionNote.trim()
          ? form.infusionNote.trim()
          : form.infusionNote.trim() || undefined,
      tastingNotes,
      story: form.story.trim(),
      recommendedFor: form.recommendedFor.trim() || "Pour Over, Espresso",
      image: imageUrl,
      prices: { 100: p100, 200: p200, 500: p500 },
      availableWeights: form.availableWeights,
      availability: form.availability,
      stockGrams,
      isActive: form.isActive,
    };

    setSaving(true);
    setFormError(null);

    try {
      const url = editingBean
        ? `/api/beans/${encodeURIComponent(editingBean.id)}`
        : "/api/beans";
      const method = editingBean ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        bean?: CoffeeBean;
        error?: string;
      };

      if (!res.ok || !data.bean) {
        setFormError(data.error || "Could not save bean.");
        setSaving(false);
        return;
      }

      if (editingBean) {
        setBeans((prev) =>
          prev.map((item) => (item.id === editingBean.id ? data.bean! : item))
        );
        setNotice(`Updated "${data.bean.name}".`);
      } else {
        setBeans((prev) => [data.bean!, ...prev]);
        setNotice(`Added "${data.bean.name}" to catalogue.`);
      }

      setSaving(false);
      setModalOpen(false);
    } catch {
      setFormError("Network error while saving bean.");
      setSaving(false);
    }
  }

  async function handleToggleActive(bean: CoffeeBean) {
    if (togglingId) return;
    setTogglingId(bean.id);
    setError(null);

    const nextActive = bean.isActive === false;
    try {
      const res = await fetch(`/api/beans/${encodeURIComponent(bean.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        bean?: CoffeeBean;
        error?: string;
      };
      if (!res.ok || !data.bean) {
        throw new Error(data.error || "Failed to update visibility.");
      }
      setBeans((prev) =>
        prev.map((item) => (item.id === bean.id ? data.bean! : item))
      );
      setNotice(
        `"${bean.name}" is now ${nextActive ? "active on storefront" : "hidden from storefront"}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle bean status.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingBean || deletingBusy) return;
    setDeletingBusy(true);
    setError(null);

    try {
      const res = await fetch(`/api/beans/${encodeURIComponent(deletingBean.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to delete bean.");
      }
      const removedName = deletingBean.name;
      setBeans((prev) => prev.filter((item) => item.id !== deletingBean.id));
      setDeletingBean(null);
      setNotice(`Deleted "${removedName}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete bean.");
    } finally {
      setDeletingBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#1C1510] px-4 text-[#F3EAE0]">
        <div className="flex items-center gap-3 text-sm text-[#C4B3A2]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D4A36A]" aria-hidden="true" />
          <span>Verifying admin session...</span>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6EFE6] text-[#231A14]">
      <AdminNav
        username={session.username ?? "Admin"}
        storageMode={session.storageMode}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Brand Logo & Identity Manager */}
        <BrandLogoManager />

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#946832]">
              Bean Catalogue CMS
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#231A14] sm:text-4xl">
              Roastery Lot Catalogue
            </h1>
            <p className="mt-1 text-sm text-[#5C4A3D]">
              Manage single-origin, botanical infused, and reserve lots ({beans.length} total).
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-[#1C1510] px-4 py-2.5 text-sm font-semibold text-[#F3EAE0] transition-colors hover:bg-[#31251D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8864B] sm:self-auto"
          >
            <Plus className="h-4 w-4 text-[#D4A36A]" aria-hidden="true" />
            <span>Add Bean</span>
          </button>
        </div>

        {/* Notices & Errors */}
        {notice && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
          >
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="text-emerald-800 hover:text-emerald-950"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchBeans()}
              className="rounded-md bg-red-900 px-3 py-1 text-xs font-medium text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <section
          aria-label="Search and filter beans"
          className="mt-6 flex flex-col gap-3 rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] p-4 md:flex-row md:items-center md:justify-between"
        >
          <div className="relative flex-1 md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A685B]"
              aria-hidden="true"
            />
            <label htmlFor="cms-search" className="sr-only">
              Search beans by lot code, name, origin, or notes
            </label>
            <input
              id="cms-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lot code, name, origin, or notes..."
              className="w-full rounded-lg border border-[#D8C8B6] bg-white py-2 pl-9 pr-3 text-sm text-[#231A14] placeholder-[#8C7A6B] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by collection tier"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { key: "all", label: "All" },
                { key: "premium", label: "Premium Reserve" },
                { key: "regular", label: "Regular" },
                { key: "infused", label: "Infused" },
              ] as const
            ).map((tab) => {
              const active = filterKey === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterKey(tab.key)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#1C1510] text-[#D4A36A]"
                      : "border border-[#D8C8B6] bg-[#F6EFE6] text-[#5C4A3D] hover:border-[#B8864B] hover:text-[#231A14]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Catalogue Table / Cards */}
        {loading ? (
          <div className="mt-10 flex items-center justify-center gap-3 py-16 text-sm text-[#5C4A3D]">
            <Loader2 className="h-5 w-5 animate-spin text-[#946832]" aria-hidden="true" />
            <span>Loading bean catalogue...</span>
          </div>
        ) : filteredBeans.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D8C8B6] bg-[#FAF6F0] px-6 py-14 text-center">
            <p className="font-display text-xl font-semibold text-[#231A14]">
              No matching beans found
            </p>
            <p className="mt-1 text-sm text-[#5C4A3D]">
              Try adjusting your search or filter, or add a new bean lot.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1C1510] px-4 py-2 text-xs font-semibold text-[#F3EAE0] hover:bg-[#31251D]"
            >
              <Plus className="h-3.5 w-3.5 text-[#D4A36A]" aria-hidden="true" />
              <span>Add Bean</span>
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mt-6 hidden overflow-hidden rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] shadow-xs lg:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD2C3] bg-[#EFE5D8]/70 text-[11px] font-semibold uppercase tracking-wider text-[#5C4A3D]">
                      <th className="px-4 py-3">Lot</th>
                      <th className="px-4 py-3">Bean &amp; Origin</th>
                      <th className="px-4 py-3">Tier &amp; Series</th>
                      <th className="px-4 py-3">Prices (100g / 200g / 500g)</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DDD0]">
                    {filteredBeans.map((bean) => {
                      const active = bean.isActive !== false;
                      const stock = bean.stockGrams ?? 0;
                      const lowStock = stock < 1000;
                      return (
                        <tr
                          key={bean.id}
                          className={`transition-colors hover:bg-[#F6EFE6]/70 ${
                            active ? "" : "opacity-65"
                          }`}
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <span className="inline-block rounded border border-[#D8C8B6] bg-[#EFE5D8] px-2 py-0.5 font-mono text-xs font-semibold text-[#231A14]">
                              {bean.lotCode}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold text-[#231A14]">{bean.name}</div>
                            <div className="mt-0.5 text-xs text-[#5C4A3D]">
                              {bean.origin} &middot; {bean.region}
                            </div>
                            <div className="mt-1 text-[11px] text-[#7A685B]">
                              {bean.roastLevel} &middot; {bean.process}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-1.5">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  bean.tier === "premium"
                                    ? "bg-[#1C1510] text-[#D4A36A]"
                                    : "border border-[#D8C8B6] bg-[#EFE5D8] text-[#5C4A3D]"
                                }`}
                              >
                                {bean.tier === "premium" ? "Premium Reserve" : "Regular"}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                  bean.series === "infused"
                                    ? "border border-[#B8864B]/40 bg-[#B8864B]/15 text-[#7A4B2A]"
                                    : "border border-[#DFD2C3] bg-white text-[#5C4A3D]"
                                }`}
                              >
                                {bean.series === "infused" && (
                                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                                )}
                                <span>
                                  {bean.series === "infused" ? "Infused" : "Single Origin"}
                                </span>
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="space-y-0.5 text-xs">
                              {WEIGHT_OPTIONS.map((w) => {
                                const enabled = bean.availableWeights.includes(w);
                                return (
                                  <div
                                    key={w}
                                    className={`flex items-center justify-between gap-3 ${
                                      enabled ? "text-[#231A14]" : "text-[#A08E7E] line-through"
                                    }`}
                                  >
                                    <span className="font-mono text-[11px]">{w}g</span>
                                    <span className="font-medium">
                                      {formatIDR(bean.prices[w] ?? 0)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                                lowStock
                                  ? "border border-amber-700/30 bg-amber-100 text-amber-950"
                                  : "bg-[#EFE5D8]/80 text-[#231A14]"
                              }`}
                            >
                              {lowStock && (
                                <AlertTriangle className="h-3 w-3 text-amber-700" aria-hidden="true" />
                              )}
                              <span>{stock.toLocaleString("id-ID")}g</span>
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <button
                              type="button"
                              onClick={() => void handleToggleActive(bean)}
                              disabled={togglingId === bean.id}
                              aria-label={
                                active
                                  ? `Hide ${bean.name} from storefront`
                                  : `Show ${bean.name} on storefront`
                              }
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                active
                                  ? "border border-emerald-700/25 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                                  : "border border-[#CBBBA8] bg-[#EFE5D8] text-[#5C4A3D] hover:bg-[#E5D7C6]"
                              }`}
                            >
                              {togglingId === bean.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                              ) : active ? (
                                <Eye className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <EyeOff className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{active ? "Active" : "Hidden"}</span>
                            </button>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(bean)}
                                className="inline-flex items-center gap-1 rounded-md border border-[#D8C8B6] bg-white px-2.5 py-1.5 text-xs font-medium text-[#231A14] transition-colors hover:border-[#B8864B] hover:bg-[#EFE5D8]"
                              >
                                <Edit3 className="h-3.5 w-3.5 text-[#946832]" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingBean(bean)}
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-800 transition-colors hover:border-red-400 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:hidden">
              {filteredBeans.map((bean) => {
                const active = bean.isActive !== false;
                const stock = bean.stockGrams ?? 0;
                const lowStock = stock < 1000;
                return (
                  <article
                    key={bean.id}
                    className={`rounded-xl border border-[#DFD2C3] bg-[#FAF6F0] p-4 shadow-xs ${
                      active ? "" : "opacity-70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded border border-[#D8C8B6] bg-[#EFE5D8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#231A14]">
                          {bean.lotCode}
                        </span>
                        <h2 className="mt-1.5 text-base font-semibold text-[#231A14]">
                          {bean.name}
                        </h2>
                        <p className="text-xs text-[#5C4A3D]">
                          {bean.origin} &middot; {bean.region}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleToggleActive(bean)}
                        disabled={togglingId === bean.id}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          active
                            ? "border border-emerald-700/25 bg-emerald-50 text-emerald-900"
                            : "border border-[#CBBBA8] bg-[#EFE5D8] text-[#5C4A3D]"
                        }`}
                      >
                        {active ? "Active" : "Hidden"}
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          bean.tier === "premium"
                            ? "bg-[#1C1510] text-[#D4A36A]"
                            : "border border-[#D8C8B6] bg-[#EFE5D8] text-[#5C4A3D]"
                        }`}
                      >
                        {bean.tier === "premium" ? "Premium Reserve" : "Regular"}
                      </span>
                      <span className="rounded-full border border-[#DFD2C3] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#5C4A3D]">
                        {bean.series === "infused" ? "Infused" : "Single Origin"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          lowStock
                            ? "bg-amber-100 text-amber-950"
                            : "bg-[#EFE5D8] text-[#231A14]"
                        }`}
                      >
                        Stock: {stock.toLocaleString("id-ID")}g
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-[#EFE5D8]/60 p-2.5 text-xs">
                      {WEIGHT_OPTIONS.map((w) => {
                        const enabled = bean.availableWeights.includes(w);
                        return (
                          <div
                            key={w}
                            className={enabled ? "text-[#231A14]" : "text-[#A08E7E] line-through"}
                          >
                            <div className="font-mono text-[10px] text-[#5C4A3D]">{w}g</div>
                            <div className="font-semibold">{formatIDR(bean.prices[w] ?? 0)}</div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#E9DDD0] pt-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(bean)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#D8C8B6] bg-white px-3 py-1.5 text-xs font-medium text-[#231A14] hover:border-[#B8864B]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#946832]" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingBean(bean)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Create / Edit Bean Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bean-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/70 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <div className="animate-modal-rise flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#3A2C22] bg-[#FAF6F0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DFD2C3] bg-[#1C1510] px-6 py-4 text-[#F3EAE0]">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D4A36A]">
                  {editingBean ? `Editing ${editingBean.lotCode}` : "New Roastery Lot"}
                </p>
                <h2 id="bean-modal-title" className="font-display text-2xl font-semibold">
                  {editingBean ? "Edit Bean Lot" : "Add Bean Lot"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#C4B3A2] hover:bg-[#261D17] hover:text-[#F3EAE0]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveBean} className="overflow-y-auto px-6 py-5">
              {formError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="field-lotCode" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Lot Code *
                  </label>
                  <input
                    id="field-lotCode"
                    type="text"
                    required
                    value={form.lotCode}
                    onChange={(e) => setForm((f) => ({ ...f, lotCode: e.target.value }))}
                    placeholder="e.g. RSV-05 or REG-07"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-name" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Bean Name *
                  </label>
                  <input
                    id="field-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Gayo Wine Reserve"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-origin" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Origin (Country) *
                  </label>
                  <input
                    id="field-origin"
                    type="text"
                    required
                    value={form.origin}
                    onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                    placeholder="e.g. Indonesia, Ethiopia, Panama"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-region" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Region
                  </label>
                  <input
                    id="field-region"
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                    placeholder="e.g. Takengon, Aceh"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-altitude" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Altitude
                  </label>
                  <input
                    id="field-altitude"
                    type="text"
                    value={form.altitude}
                    onChange={(e) => setForm((f) => ({ ...f, altitude: e.target.value }))}
                    placeholder="e.g. 1,650 masl"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-varietal" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Varietal
                  </label>
                  <input
                    id="field-varietal"
                    type="text"
                    value={form.varietal}
                    onChange={(e) => setForm((f) => ({ ...f, varietal: e.target.value }))}
                    placeholder="e.g. Pink Bourbon, Heirloom"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-process" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Process
                  </label>
                  <input
                    id="field-process"
                    type="text"
                    value={form.process}
                    onChange={(e) => setForm((f) => ({ ...f, process: e.target.value }))}
                    placeholder="e.g. Washed, Anaerobic Natural"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-roastLevel" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Roast Level
                  </label>
                  <select
                    id="field-roastLevel"
                    value={form.roastLevel}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, roastLevel: e.target.value as RoastLevel }))
                    }
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  >
                    {ROAST_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="field-tier" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Collection Tier
                  </label>
                  <select
                    id="field-tier"
                    value={form.tier}
                    onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value as BeanTier }))}
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  >
                    <option value="premium">Premium Reserve</option>
                    <option value="regular">Regular</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="field-series" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Series
                  </label>
                  <select
                    id="field-series"
                    value={form.series}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, series: e.target.value as BeanSeries }))
                    }
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  >
                    <option value="single-origin">Single Origin</option>
                    <option value="infused">Infused</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="field-infusionNote" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Infusion Note {form.series === "infused" ? "(Recommended for Infused)" : "(Optional)"}
                  </label>
                  <input
                    id="field-infusionNote"
                    type="text"
                    value={form.infusionNote}
                    onChange={(e) => setForm((f) => ({ ...f, infusionNote: e.target.value }))}
                    placeholder="e.g. Co-fermented with ripe yellow peach and white jasmine petals"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="field-tastingNotes" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Tasting Notes (comma-separated)
                  </label>
                  <input
                    id="field-tastingNotes"
                    type="text"
                    value={form.tastingNotesText}
                    onChange={(e) => setForm((f) => ({ ...f, tastingNotesText: e.target.value }))}
                    placeholder="White Jasmine, Bergamot Tea, White Peach, Wildflower Honey"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="field-story" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Roast Story
                  </label>
                  <textarea
                    id="field-story"
                    rows={3}
                    value={form.story}
                    onChange={(e) => setForm((f) => ({ ...f, story: e.target.value }))}
                    placeholder="Describe the origin terroir, fermentation, and cup profile..."
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-recommendedFor" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Recommended Brew Methods
                  </label>
                  <input
                    id="field-recommendedFor"
                    type="text"
                    value={form.recommendedFor}
                    onChange={(e) => setForm((f) => ({ ...f, recommendedFor: e.target.value }))}
                    placeholder="e.g. V60, Kalita Wave, Espresso"
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  />
                </div>

                <div>
                  <label htmlFor="field-availability" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Availability Label
                  </label>
                  <select
                    id="field-availability"
                    value={form.availability}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        availability: e.target.value as CoffeeBean["availability"],
                      }))
                    }
                    className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Image Picker */}
                <div className="sm:col-span-2">
                  <label htmlFor="field-imageSelect" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                    Product Image
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      id="field-imageSelect"
                      value={form.imageMode === "custom" ? "__custom__" : form.imagePreset}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "__custom__") {
                          setForm((f) => ({ ...f, imageMode: "custom" }));
                        } else {
                          setForm((f) => ({
                            ...f,
                            imageMode: "preset",
                            imagePreset: val,
                          }));
                        }
                      }}
                      className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                    >
                      {PRESET_IMAGES.map((img) => (
                        <option key={img.value} value={img.value}>
                          {img.label} ({img.value})
                        </option>
                      ))}
                      <option value="__custom__">Custom Image URL</option>
                    </select>

                    {form.imageMode === "custom" && (
                      <input
                        id="field-imageCustom"
                        type="url"
                        aria-label="Custom image URL"
                        value={form.imageCustom}
                        onChange={(e) => setForm((f) => ({ ...f, imageCustom: e.target.value }))}
                        placeholder="https://... or /images/..."
                        className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                      />
                    )}
                  </div>
                </div>

                {/* Prices */}
                <div className="sm:col-span-2">
                  <p className="mb-2 text-xs font-semibold text-[#5C4A3D]">
                    Pricing in IDR (100g / 200g / 500g)
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="field-price100" className="mb-1 block text-[11px] font-medium text-[#5C4A3D]">
                        100g Price (IDR)
                      </label>
                      <input
                        id="field-price100"
                        type="number"
                        min={0}
                        step={1000}
                        value={form.price100}
                        onChange={(e) => setForm((f) => ({ ...f, price100: e.target.value }))}
                        className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-price200" className="mb-1 block text-[11px] font-medium text-[#5C4A3D]">
                        200g Price (IDR)
                      </label>
                      <input
                        id="field-price200"
                        type="number"
                        min={0}
                        step={1000}
                        value={form.price200}
                        onChange={(e) => setForm((f) => ({ ...f, price200: e.target.value }))}
                        className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-price500" className="mb-1 block text-[11px] font-medium text-[#5C4A3D]">
                        500g Price (IDR)
                      </label>
                      <input
                        id="field-price500"
                        type="number"
                        min={0}
                        step={1000}
                        value={form.price500}
                        onChange={(e) => setForm((f) => ({ ...f, price500: e.target.value }))}
                        className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                      />
                    </div>
                  </div>
                </div>

                {/* Available Weights */}
                <div>
                  <span className="mb-2 block text-xs font-semibold text-[#5C4A3D]">
                    Available Bag Weights
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {WEIGHT_OPTIONS.map((w) => {
                      const checked = form.availableWeights.includes(w);
                      return (
                        <label
                          key={w}
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            checked
                              ? "border-[#B8864B] bg-[#EFE5D8] text-[#231A14]"
                              : "border-[#D8C8B6] bg-white text-[#5C4A3D]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleWeight(w)}
                            className="h-3.5 w-3.5 accent-[#1C1510]"
                          />
                          <span>{w}g</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Stock & Active */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="field-stockGrams" className="mb-1 block text-xs font-semibold text-[#5C4A3D]">
                      Stock (grams)
                    </label>
                    <input
                      id="field-stockGrams"
                      type="number"
                      min={0}
                      step={100}
                      value={form.stockGrams}
                      onChange={(e) => setForm((f) => ({ ...f, stockGrams: e.target.value }))}
                      className="w-full rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-sm text-[#231A14] focus:border-[#B8864B] focus:outline-none focus:ring-2 focus:ring-[#B8864B]/25"
                    />
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="inline-flex items-center gap-2 rounded-lg border border-[#D8C8B6] bg-white px-3 py-2 text-xs font-semibold text-[#231A14]">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                        className="h-3.5 w-3.5 accent-[#1C1510]"
                      />
                      <span>Active on Storefront</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#DFD2C3] pt-4">
                <button
                  type="button"
                  onClick={() => !saving && setModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-[#D8C8B6] bg-white px-4 py-2 text-sm font-medium text-[#5C4A3D] transition-colors hover:bg-[#EFE5D8] disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1C1510] px-5 py-2 text-sm font-semibold text-[#F3EAE0] transition-colors hover:bg-[#31251D] disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#D4A36A]" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingBean ? "Save Changes" : "Create Bean"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBean && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/70 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingBusy) setDeletingBean(null);
          }}
        >
          <div className="animate-modal-rise w-full max-w-md rounded-2xl border border-[#DFD2C3] bg-[#FAF6F0] p-6 shadow-2xl">
            <h2 id="delete-modal-title" className="font-display text-2xl font-semibold text-[#231A14]">
              Delete Bean Lot?
            </h2>
            <p className="mt-2 text-sm text-[#5C4A3D]">
              This will permanently remove{" "}
              <strong className="text-[#231A14]">
                {deletingBean.lotCode} ({deletingBean.name})
              </strong>{" "}
              from the catalogue. This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingBean(null)}
                disabled={deletingBusy}
                className="rounded-lg border border-[#D8C8B6] bg-white px-4 py-2 text-sm font-medium text-[#5C4A3D] hover:bg-[#EFE5D8] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deletingBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white hover:bg-red-900 disabled:opacity-60"
              >
                {deletingBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Bean</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
