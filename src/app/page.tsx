"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import { BeanDetailModal } from "@/components/BeanDetailModal";
import { formatIDR, type CoffeeBean } from "@/data/beans";
import { useCart } from "@/context/CartContext";
import { useBeans } from "@/hooks/useBeans";

const HOME_CURATION_IDS = [
  "panama-boquete-geisha",
  "colombia-huila-peach-jasmine",
  "java-preanger-honey",
];

export default function HomePage() {
  const { addItem } = useCart();
  const { beans } = useBeans();
  const [selectedBean, setSelectedBean] = useState<CoffeeBean | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const curatedBeans = useMemo(() => {
    const byId = HOME_CURATION_IDS.map((id) =>
      beans.find((b) => b.id === id)
    ).filter((b): b is CoffeeBean => Boolean(b));

    if (byId.length === 3) return byId;

    const selected: CoffeeBean[] = [...byId];
    const hasId = (id: string) => selected.some((b) => b.id === id);
    const premiumCount = () => selected.filter((b) => b.tier === "premium").length;
    const regularCount = () => selected.filter((b) => b.tier === "regular").length;

    for (const bean of beans) {
      if (selected.length >= 3) break;
      if (hasId(bean.id)) continue;
      if (bean.tier === "premium" && premiumCount() < 2) {
        selected.push(bean);
      } else if (bean.tier === "regular" && regularCount() < 1) {
        selected.push(bean);
      }
    }

    for (const bean of beans) {
      if (selected.length >= 3) break;
      if (!hasId(bean.id)) selected.push(bean);
    }

    return selected;
  }, [beans]);

  const handleQuickAdd = (bean: CoffeeBean) => {
    const defaultWeight = bean.availableWeights[0];
    addItem(bean, defaultWeight, "Whole Bean");
    setAddedId(bean.id);
    setTimeout(() => {
      setAddedId((curr) => (curr === bean.id ? null : curr));
    }, 1400);
  };

  return (
    <SiteShell>
      <Hero />

      {/* Calm Editorial Brand Teaser */}
      <section className="bg-[#F6EFE6] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-7">
                <p className="font-display text-lg italic text-[#946832]">
                  The Roastery
                </p>
                <h2 className="font-display mt-2 text-4xl leading-[1.12] font-normal text-[#231A14] sm:text-5xl">
                  Small-batch roasting shaped by origin, patience, and warm craft.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-base leading-relaxed text-[#5C4A3D]">
                  Other Form roasts traceable single-origin harvests, botanical infused lots, and
                  rare specialty micro-lots in deliberate small profiles.
                </p>
                <div className="mt-6">
                  <Link
                    href="/story"
                    className="editorial-link inline-block text-sm font-semibold text-[#231A14] transition-colors hover:text-[#946832]"
                  >
                    Read Our Story
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Two Chapters Editorial Portal (Reserve vs Regular & Infused) */}
      <section className="bg-[#EFE5D8] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Dark Walnut Portal: Premium Reserve */}
              <Link
                href="/reserve"
                className="group relative flex min-h-[460px] flex-col justify-end overflow-hidden border border-[#B8864B]/40 bg-[#1C1510] p-8 text-[#F3EAE0] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4A36A] sm:p-10"
              >
                <img
                  src="/images/premium-reserve.jpg"
                  alt="Other Form Premium Reserve matte coffee canister on dark walnut wood"
                  width={900}
                  height={1200}
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-[#1C1510]/60 to-[#1C1510]/15"
                />
                <div className="relative z-10 max-w-md">
                  <p className="font-display text-lg italic text-[#D4A36A]">
                    Chapter One
                  </p>
                  <h2 className="font-display mt-1 text-4xl font-normal text-[#F3EAE0] sm:text-5xl">
                    The Reserve Collection
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#D8C9B8]">
                    Numbered specialty micro-lots and rare botanical co-ferments presented in matte
                    100g and 200g editions.
                  </p>
                  <span className="editorial-link mt-6 inline-block text-sm font-semibold text-[#D4A36A]">
                    Enter The Reserve
                  </span>
                </div>
              </Link>

              {/* Warm Timber Portal: Full Catalogue & Infused */}
              <Link
                href="/catalogue"
                className="group relative flex min-h-[460px] flex-col justify-end overflow-hidden border border-[#231A14]/15 bg-[#261D17] p-8 text-[#F3EAE0] transition-all duration-300 hover:-translate-y-1 hover:border-[#946832] sm:p-10"
              >
                <img
                  src="/images/infused-botanical.jpg"
                  alt="Infused and single-origin coffee beans on aged teak wood with dried peach and jasmine"
                  width={1200}
                  height={900}
                  className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1C1510]/95 via-[#1C1510]/50 to-transparent"
                />
                <div className="relative z-10 max-w-md">
                  <p className="font-display text-lg italic text-[#D4A36A]">
                    Chapter Two
                  </p>
                  <h2 className="font-display mt-1 text-4xl font-normal text-[#F3EAE0] sm:text-5xl">
                    Origins &amp; Infused Series
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#E3D5C5]">
                    Indonesian highlands, global classics, and expressive fruit-and-spice infused
                    roasts crafted for daily brewing.
                  </p>
                  <span className="editorial-link mt-6 inline-block text-sm font-semibold text-[#F3EAE0]">
                    Explore Full Catalogue
                  </span>
                </div>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Light Curated 3-Lot Tasting Preview */}
      <section className="bg-[#F6EFE6] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-[#231A14]/12 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="font-display text-lg italic text-[#946832]">
                  On the Roasting Table
                </p>
                <h2 className="font-display mt-1 text-3xl font-normal text-[#231A14] sm:text-4xl">
                  Three signature pours to begin with.
                </h2>
              </div>
              <Link
                href="/catalogue"
                className="editorial-link text-sm font-semibold text-[#231A14] transition-colors hover:text-[#946832]"
              >
                View All {beans.length} Roasts
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
            {curatedBeans.map((bean, index) => {
              const isPremium = bean.tier === "premium";
              const defaultWeight = bean.availableWeights[0];
              const isJustAdded = addedId === bean.id;

              return (
                <Reveal key={bean.id} delayMs={index * 90}>
                  <article
                    className={`group flex h-full flex-col justify-between border transition-all duration-300 hover:-translate-y-1 ${
                      isPremium
                        ? "border-[#B8864B]/45 bg-[#1C1510] text-[#F3EAE0] hover:border-[#D4A36A]"
                        : "border-[#231A14]/12 bg-[#FAF6F0] text-[#231A14] hover:border-[#946832]/50"
                    }`}
                  >
                    <div>
                      <div className="relative overflow-hidden">
                        <img
                          src={bean.image}
                          alt={`${bean.name} from ${bean.origin}`}
                          width={800}
                          height={600}
                          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div className="absolute top-3.5 left-3.5 flex gap-2">
                          <span
                            className={`px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                              isPremium
                                ? "border border-[#D4A36A]/60 bg-[#1C1510]/90 text-[#D4A36A]"
                                : "bg-[#FAF6F0]/92 text-[#231A14]"
                            }`}
                          >
                            {isPremium ? "Premium Reserve" : "Regular Line"}
                          </span>
                          {bean.series === "infused" && (
                            <span className="bg-[#7A4B2A] px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#F3EAE0] uppercase">
                              Infused
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6">
                        <p
                          className={`text-xs ${
                            isPremium ? "text-[#D4A36A]" : "font-medium text-[#946832]"
                          }`}
                        >
                          {bean.origin} &middot; {bean.roastLevel}
                        </p>
                        <h3 className="font-display mt-1.5 text-2xl font-medium">
                          {bean.name}
                        </h3>
                        <p
                          className={`mt-2 text-xs leading-relaxed ${
                            isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"
                          }`}
                        >
                          {bean.tastingNotes.slice(0, 3).join(", ")}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-auto flex items-center justify-between gap-3 border-t px-6 py-4 ${
                        isPremium ? "border-[#F3EAE0]/12" : "border-[#231A14]/10"
                      }`}
                    >
                      <span className="font-display text-xl font-semibold">
                        {formatIDR(bean.prices[defaultWeight])}
                        <span className="ml-1 font-sans text-[11px] font-normal opacity-75">
                          /{defaultWeight}g
                        </span>
                      </span>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedBean(bean)}
                          className={`min-h-10 border px-3 py-1.5 text-xs font-medium transition-colors ${
                            isPremium
                              ? "border-[#F3EAE0]/25 text-[#F3EAE0] hover:border-[#D4A36A] hover:text-[#D4A36A]"
                              : "border-[#231A14]/20 text-[#231A14] hover:border-[#231A14]"
                          }`}
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(bean)}
                          className={`inline-flex min-h-10 items-center gap-1 px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${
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
                            "Add"
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Minimal Brew Guide Invitation */}
          <Reveal delayMs={120}>
            <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#231A14]/12 pt-10 sm:flex-row sm:items-center">
              <div>
                <p className="font-display text-2xl text-[#231A14]">
                  Brewing Other Form at home?
                </p>
                <p className="mt-1 text-sm text-[#5C4A3D]">
                  Use our interactive brew ratio calculator for V60, Japanese iced filter, espresso,
                  and French press.
                </p>
              </div>
              <Link
                href="/brew-guide"
                className="inline-flex min-h-11 shrink-0 items-center justify-center border border-[#231A14] px-6 py-2.5 text-sm font-medium text-[#231A14] transition-all duration-200 hover:bg-[#231A14] hover:text-[#F3EAE0] active:scale-[0.98]"
              >
                Open Brew Guide
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <BeanDetailModal bean={selectedBean} onClose={() => setSelectedBean(null)} />
    </SiteShell>
  );
}
