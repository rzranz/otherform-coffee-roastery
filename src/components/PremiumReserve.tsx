"use client";

import React, { useMemo, useState } from "react";
import { Check } from "lucide-react";
import {
  GRIND_OPTIONS,
  formatIDR,
  type CoffeeBean,
  type GrindOption,
  type WeightOption,
} from "@/data/beans";
import { useCart } from "@/context/CartContext";
import { useBeans } from "@/hooks/useBeans";

interface PremiumReserveProps {
  onInspectBean: (bean: CoffeeBean) => void;
}

function SensoryBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs tracking-wide text-[#C4B3A2]">{label}</span>
      <div className="flex items-center gap-1.5" aria-label={`${label}: ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            style={{ transitionDelay: `${step * 35}ms` }}
            className={`h-1.5 w-6 transition-all duration-400 ${
              step <= value ? "scale-y-110 bg-[#D4A36A]" : "bg-[#F3EAE0]/15"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function PremiumReserve({ onInspectBean }: PremiumReserveProps) {
  const { addItem } = useCart();
  const { beans } = useBeans();
  const premiumBeans = useMemo(
    () => beans.filter((b) => b.tier === "premium"),
    [beans]
  );

  const [activeId, setActiveId] = useState<string>(premiumBeans[0]?.id ?? "");
  const [selectedWeight, setSelectedWeight] = useState<WeightOption>(100);
  const [selectedGrind, setSelectedGrind] = useState<GrindOption>("Whole Bean");
  const [justAdded, setJustAdded] = useState(false);

  const activeBean =
    premiumBeans.find((b) => b.id === activeId) ?? premiumBeans[0];

  if (!activeBean) {
    return null;
  }

  const effectiveWeight = activeBean.availableWeights.includes(selectedWeight)
    ? selectedWeight
    : activeBean.availableWeights[0];

  const handleSelectLot = (bean: CoffeeBean) => {
    setActiveId(bean.id);
    setJustAdded(false);
    if (!bean.availableWeights.includes(selectedWeight)) {
      setSelectedWeight(bean.availableWeights[0]);
    }
  };

  const handleAddReserve = () => {
    addItem(activeBean, effectiveWeight, selectedGrind);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <section
      id="reserve"
      className="walnut-grain relative bg-[#1C1510] pt-32 pb-24 text-[#F3EAE0] sm:pt-36 sm:pb-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F3EAE0]/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-display text-xl italic text-[#D4A36A]">
              The Reserve Collection
            </p>
            <h1 className="font-display mt-2 text-4xl leading-[1.08] font-normal text-[#F3EAE0] sm:text-5xl lg:text-6xl">
              Rare micro-lots, presented with quiet ceremony.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#C4B3A2] sm:text-base">
            Numbered specialty harvests and expressive botanical co-ferments sealed in matte
            light-blocking canisters. Allocated in 100g and 200g editions.
          </p>
        </div>

        {/* Interactive Lot Switcher */}
        <div
          role="tablist"
          aria-label="Premium Reserve Lots"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {premiumBeans.map((bean) => {
            const isActive = bean.id === activeBean.id;
            return (
              <button
                key={bean.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectLot(bean)}
                className={`group flex flex-col items-start border p-4 text-left transition-all duration-250 active:scale-[0.99] ${
                  isActive
                    ? "border-[#D4A36A] bg-[#261D17] shadow-lg shadow-black/25"
                    : "border-[#F3EAE0]/12 bg-[#1C1510] hover:-translate-y-0.5 hover:border-[#F3EAE0]/30 hover:bg-[#261D17]/60"
                }`}
              >
                <div className="flex w-full items-center justify-between text-[11px] tracking-[0.18em] uppercase">
                  <span className={isActive ? "text-[#D4A36A]" : "text-[#C4B3A2]"}>
                    {bean.lotCode}
                  </span>
                  <span className="text-[#C4B3A2]">
                    {bean.series === "infused" ? "Infused Reserve" : bean.origin}
                  </span>
                </div>
                <span className="font-display mt-2 text-xl font-medium text-[#F3EAE0] transition-colors group-hover:text-[#D4A36A]">
                  {bean.name}
                </span>
                <span className="mt-1 text-xs text-[#C4B3A2]">
                  From {formatIDR(bean.prices[bean.availableWeights[0]])} / {bean.availableWeights[0]}g
                </span>
              </button>
            );
          })}
        </div>

        {/* Luxury Spotlight Stage */}
        <div
          key={activeBean.id}
          className="animate-fade-in mt-10 grid items-stretch gap-10 border border-[#D4A36A]/25 bg-[#261D17] p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12"
        >
          {/* Gallery Visual */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="group relative overflow-hidden bg-[#1C1510]">
              <img
                src={activeBean.image}
                alt={`${activeBean.name}, Other Form Premium Reserve`}
                width={900}
                height={1200}
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              />
              <div className="absolute top-4 left-4 border border-[#D4A36A]/50 bg-[#1C1510]/85 px-3 py-1.5 text-[11px] font-medium tracking-[0.2em] text-[#D4A36A] uppercase">
                {activeBean.lotCode} / {activeBean.availability}
              </div>
            </div>

            <div className="mt-5 border-t border-[#F3EAE0]/12 pt-5">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.2em] text-[#D4A36A] uppercase">
                Sensory Architecture
              </p>
              <div className="space-y-2.5">
                <SensoryBar label="Acidity" value={activeBean.sensory.acidity} />
                <SensoryBar label="Sweetness" value={activeBean.sensory.sweetness} />
                <SensoryBar label="Body" value={activeBean.sensory.body} />
                <SensoryBar label="Aroma" value={activeBean.sensory.aroma} />
              </div>
            </div>
          </div>

          {/* Provenance Dossier & Acquisition */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.16em] text-[#D4A36A] uppercase">
                <span>{activeBean.origin}</span>
                <span aria-hidden="true">/</span>
                <span>{activeBean.region}</span>
                {activeBean.series === "infused" && (
                  <>
                    <span aria-hidden="true">/</span>
                    <span>Botanical Infused</span>
                  </>
                )}
              </div>

              <h2 className="font-display mt-3 text-4xl font-normal text-[#F3EAE0] sm:text-5xl">
                {activeBean.name}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D8C9B8]">
                {activeBean.story}
              </p>

              {activeBean.infusionNote && (
                <div className="mt-5 border-l-2 border-[#D4A36A] bg-[#1C1510]/60 px-4 py-3 text-sm text-[#E8DACB]">
                  <span className="font-semibold text-[#D4A36A]">Infusion Note: </span>
                  {activeBean.infusionNote}
                </div>
              )}

              {/* Tasting Notes */}
              <div className="mt-7">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C4B3A2] uppercase">
                  Cup Profile
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeBean.tastingNotes.map((note) => (
                    <span
                      key={note}
                      className="border border-[#D4A36A]/35 bg-[#1C1510]/70 px-3.5 py-1.5 text-xs font-medium text-[#F3EAE0]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              {/* Provenance Ledger */}
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[#F3EAE0]/12 py-6 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#C4B3A2] uppercase">
                    Elevation
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F3EAE0]">
                    {activeBean.altitude}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#C4B3A2] uppercase">
                    Varietal
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F3EAE0]">
                    {activeBean.varietal}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#C4B3A2] uppercase">
                    Process
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F3EAE0]">
                    {activeBean.process}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#C4B3A2] uppercase">
                    Roast Profile
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F3EAE0]">
                    {activeBean.roastLevel}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Selection Controls */}
            <div className="mt-8 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reserve-weight"
                    className="block text-[11px] font-semibold tracking-[0.18em] text-[#C4B3A2] uppercase"
                  >
                    Edition Size
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2" id="reserve-weight">
                    {activeBean.availableWeights.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedWeight(w)}
                        className={`min-h-11 border px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                          effectiveWeight === w
                            ? "border-[#D4A36A] bg-[#D4A36A] text-[#1C1510]"
                            : "border-[#F3EAE0]/20 bg-[#1C1510]/60 text-[#F3EAE0] hover:border-[#D4A36A]/60"
                        }`}
                      >
                        {w}g Tin
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reserve-grind"
                    className="block text-[11px] font-semibold tracking-[0.18em] text-[#C4B3A2] uppercase"
                  >
                    Grind Preparation
                  </label>
                  <select
                    id="reserve-grind"
                    value={selectedGrind}
                    onChange={(e) => setSelectedGrind(e.target.value as GrindOption)}
                    className="mt-2 min-h-11 w-full border border-[#F3EAE0]/20 bg-[#1C1510] px-3.5 py-2 text-sm text-[#F3EAE0] transition-colors focus:border-[#D4A36A]"
                  >
                    {GRIND_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-[#F3EAE0]/12 pt-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-[#C4B3A2]">Reserve Allocation Price</p>
                  <p className="font-display text-3xl font-medium text-[#F3EAE0]">
                    {formatIDR(activeBean.prices[effectiveWeight])}
                  </p>
                </div>

                <div className="flex w-full flex-wrap gap-3 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onInspectBean(activeBean)}
                    className="min-h-12 flex-1 border border-[#F3EAE0]/25 px-5 py-3 text-sm font-medium text-[#F3EAE0] transition-all duration-200 hover:border-[#D4A36A] hover:text-[#D4A36A] active:scale-[0.98] sm:flex-none"
                  >
                    Full Tasting Sheet
                  </button>
                  <button
                    type="button"
                    onClick={handleAddReserve}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-[#B8864B] px-7 py-3 text-sm font-semibold text-[#1C1510] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D4A36A] active:scale-[0.98] sm:flex-none"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Added to Bag
                      </>
                    ) : (
                      "Add Reserve to Bag"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
