"use client";

import React, { useMemo, useState } from "react";
import { Check, Search, SlidersHorizontal } from "lucide-react";
import {
  formatIDR,
  type CoffeeBean,
} from "@/data/beans";
import { useCart } from "@/context/CartContext";
import { useBeans } from "@/hooks/useBeans";

interface BeanCatalogProps {
  onInspectBean: (bean: CoffeeBean) => void;
}

type CategoryFilter = "all" | "premium" | "infused" | "regular";

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Beans" },
  { id: "premium", label: "Premium Reserve" },
  { id: "infused", label: "Infused Series" },
  { id: "regular", label: "Regular Origins" },
];

export function BeanCatalog({ onInspectBean }: BeanCatalogProps) {
  const { addItem } = useCart();
  const { beans } = useBeans();
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [origin, setOrigin] = useState<string>("All Origins");
  const [query, setQuery] = useState<string>("");
  const [addedId, setAddedId] = useState<string | null>(null);

  const origins = useMemo(() => {
    const unique = Array.from(new Set(beans.map((b) => b.origin)));
    return ["All Origins", ...unique];
  }, [beans]);

  const filteredBeans = useMemo(() => {
    return beans.filter((bean) => {
      if (category === "premium" && bean.tier !== "premium") return false;
      if (category === "infused" && bean.series !== "infused") return false;
      if (category === "regular" && bean.tier !== "regular") return false;

      if (origin !== "All Origins" && bean.origin !== origin) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const haystack = [
          bean.name,
          bean.origin,
          bean.region,
          bean.process,
          bean.varietal,
          bean.infusionNote ?? "",
          ...bean.tastingNotes,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [beans, category, origin, query]);

  const resetFilters = () => {
    setCategory("all");
    setOrigin("All Origins");
    setQuery("");
  };

  const handleQuickAdd = (bean: CoffeeBean) => {
    const defaultWeight = bean.availableWeights[0];
    addItem(bean, defaultWeight, "Whole Bean");
    setAddedId(bean.id);
    setTimeout(() => {
      setAddedId((current) => (current === bean.id ? null : current));
    }, 1400);
  };

  return (
    <section id="catalogue" className="bg-[#F6EFE6] pt-32 pb-24 sm:pt-36 sm:pb-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#231A14]/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-display text-lg italic text-[#946832]">
              Roastery Catalogue
            </p>
            <h1 className="font-display mt-2 text-4xl leading-[1.1] font-normal text-[#231A14] sm:text-5xl">
              Single origins, botanical infusions, and reserve lots.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#5C4A3D] sm:text-base">
            Filter by collection, origin, or tasting note. Select any roast to inspect its full
            tasting sheet, choose grind preparation, or add directly to your bag.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Bean Category Filter"
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`min-h-11 px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                    active
                      ? "bg-[#231A14] text-[#F3EAE0]"
                      : "border border-[#231A14]/15 bg-[#FAF6F0] text-[#5C4A3D] hover:border-[#946832] hover:text-[#231A14]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C4A3D]"
                aria-hidden="true"
              />
              <label htmlFor="bean-search" className="sr-only">
                Search beans by name, origin, or tasting note
              </label>
              <input
                id="bean-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search origin or note (e.g. peach, cocoa)..."
                className="min-h-11 w-full border border-[#231A14]/15 bg-[#FAF6F0] py-2 pr-4 pl-10 text-sm text-[#231A14] placeholder:text-[#5C4A3D]/70 transition-colors focus:border-[#946832] sm:w-72"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#5C4A3D]"
                aria-hidden="true"
              />
              <label htmlFor="origin-filter" className="sr-only">
                Filter by origin country
              </label>
              <select
                id="origin-filter"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="min-h-11 w-full border border-[#231A14]/15 bg-[#FAF6F0] py-2 pr-8 pl-10 text-sm text-[#231A14] transition-colors focus:border-[#946832] sm:w-44"
              >
                {origins.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Result Count */}
        <p className="mt-6 text-xs font-medium tracking-wide text-[#5C4A3D]">
          Showing {filteredBeans.length} of {beans.length} roasts
        </p>

        {/* Empty State */}
        {filteredBeans.length === 0 ? (
          <div className="animate-fade-in mt-8 border border-[#231A14]/12 bg-[#EFE5D8]/60 px-6 py-16 text-center">
            <h2 className="font-display text-3xl text-[#231A14]">
              No roasts match your current filter.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5C4A3D]">
              Try clearing your search term or switching back to all origins to view our full
              roasting table.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-11 bg-[#231A14] px-6 py-2.5 text-sm font-medium text-[#F3EAE0] transition-colors hover:bg-[#946832]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredBeans.map((bean) => {
              const isPremium = bean.tier === "premium";
              const defaultWeight = bean.availableWeights[0];
              const isJustAdded = addedId === bean.id;

              return (
                <article
                  key={bean.id}
                  className={`group flex flex-col justify-between border transition-all duration-300 hover:-translate-y-1 ${
                    isPremium
                      ? "border-[#B8864B]/45 bg-[#1C1510] text-[#F3EAE0] hover:border-[#D4A36A] hover:shadow-xl hover:shadow-black/20"
                      : "border-[#231A14]/12 bg-[#FAF6F0] text-[#231A14] hover:border-[#946832]/50 hover:shadow-lg hover:shadow-[#231A14]/8"
                  }`}
                >
                  <div>
                    <div className="relative overflow-hidden">
                      <img
                        src={bean.image}
                        alt={`${bean.name} from ${bean.region}, ${bean.origin}`}
                        width={800}
                        height={600}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                        {isPremium ? (
                          <span className="border border-[#D4A36A]/60 bg-[#1C1510]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#D4A36A] uppercase">
                            Premium Reserve
                          </span>
                        ) : (
                          <span className="bg-[#FAF6F0]/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#231A14] uppercase">
                            Regular Line
                          </span>
                        )}
                        {bean.series === "infused" && (
                          <span className="bg-[#7A4B2A] px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#F3EAE0] uppercase">
                            Infused
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={
                            isPremium ? "text-[#D4A36A]" : "font-medium text-[#946832]"
                          }
                        >
                          {bean.origin} &middot; {bean.roastLevel}
                        </span>
                        <span className={isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}>
                          {bean.lotCode}
                        </span>
                      </div>

                      <h2 className="font-display mt-2 text-2xl font-medium leading-snug">
                        {bean.name}
                      </h2>

                      <p
                        className={`mt-1 text-xs ${
                          isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"
                        }`}
                      >
                        {bean.region} &middot; {bean.process}
                      </p>

                      {bean.infusionNote && (
                        <p
                          className={`mt-3 border-l-2 pl-3 text-xs leading-relaxed ${
                            isPremium
                              ? "border-[#D4A36A] text-[#E5D7C8]"
                              : "border-[#946832] text-[#5C4A3D]"
                          }`}
                        >
                          {bean.infusionNote}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {bean.tastingNotes.slice(0, 3).map((note) => (
                          <span
                            key={note}
                            className={`px-2.5 py-1 text-[11px] ${
                              isPremium
                                ? "border border-[#F3EAE0]/15 bg-[#261D17] text-[#E8DACB]"
                                : "bg-[#EFE5D8] text-[#231A14]"
                            }`}
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`mt-auto flex items-center justify-between gap-3 border-t px-6 py-4 ${
                      isPremium ? "border-[#F3EAE0]/12" : "border-[#231A14]/10"
                    }`}
                  >
                    <div>
                      <p
                        className={`text-[11px] ${
                          isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"
                        }`}
                      >
                        {defaultWeight}g pack
                      </p>
                      <p className="font-display text-xl font-semibold">
                        {formatIDR(bean.prices[defaultWeight])}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectBean(bean)}
                        className={`min-h-11 border px-3.5 py-2 text-xs font-medium transition-all duration-200 active:scale-[0.97] ${
                          isPremium
                            ? "border-[#F3EAE0]/25 text-[#F3EAE0] hover:border-[#D4A36A] hover:text-[#D4A36A]"
                            : "border-[#231A14]/20 text-[#231A14] hover:border-[#231A14]"
                        }`}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(bean)}
                        className={`inline-flex min-h-11 items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.97] ${
                          isPremium
                            ? "bg-[#B8864B] text-[#1C1510] hover:bg-[#D4A36A]"
                            : "bg-[#231A14] text-[#F3EAE0] hover:bg-[#946832]"
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Added
                          </>
                        ) : (
                          "Add to Bag"
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
