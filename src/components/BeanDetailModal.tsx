"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  GRIND_OPTIONS,
  formatIDR,
  type CoffeeBean,
  type GrindOption,
  type WeightOption,
} from "@/data/beans";
import { useCart } from "@/context/CartContext";

interface BeanDetailModalProps {
  bean: CoffeeBean | null;
  onClose: () => void;
}

export function BeanDetailModal({ bean, onClose }: BeanDetailModalProps) {
  const { addItem } = useCart();
  const [weight, setWeight] = useState<WeightOption>(200);
  const [grind, setGrind] = useState<GrindOption>("Whole Bean");

  useEffect(() => {
    if (bean) {
      setWeight(bean.availableWeights[0]);
      setGrind("Whole Bean");
    }
  }, [bean]);

  useEffect(() => {
    if (!bean) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bean, onClose]);

  if (!bean) return null;

  const isPremium = bean.tier === "premium";

  const handleAdd = () => {
    addItem(bean, weight, grind);
    onClose();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/80 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bean-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-rise relative max-h-[92vh] w-full max-w-3xl overflow-y-auto border ${
          isPremium
            ? "border-[#D4A36A]/40 bg-[#1C1510] text-[#F3EAE0]"
            : "border-[#231A14]/15 bg-[#FAF6F0] text-[#231A14]"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tasting sheet"
          className={`absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center border transition-colors ${
            isPremium
              ? "border-[#F3EAE0]/20 bg-[#1C1510]/85 text-[#F3EAE0] hover:border-[#D4A36A]"
              : "border-[#231A14]/15 bg-[#FAF6F0]/90 text-[#231A14] hover:border-[#231A14]"
          }`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid md:grid-cols-12">
          <div className="md:col-span-5">
            <img
              src={bean.image}
              alt={bean.name}
              width={800}
              height={1000}
              className="h-64 w-full object-cover md:h-full"
            />
          </div>

          <div className="p-6 sm:p-8 md:col-span-7">
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isPremium ? "text-[#D4A36A]" : "text-[#946832]"
              }`}
            >
              {isPremium ? "Premium Reserve" : "Regular Collection"} &middot; {bean.lotCode}
            </p>
            <h3
              id="bean-modal-title"
              className="font-display mt-2 text-3xl font-normal sm:text-4xl"
            >
              {bean.name}
            </h3>
            <p className={`mt-1 text-sm ${isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}`}>
              {bean.region}, {bean.origin} &middot; {bean.altitude}
            </p>

            <p
              className={`mt-4 text-sm leading-relaxed ${
                isPremium ? "text-[#E3D5C5]" : "text-[#5C4A3D]"
              }`}
            >
              {bean.story}
            </p>

            {bean.infusionNote && (
              <div
                className={`mt-4 border-l-2 px-3.5 py-2.5 text-xs ${
                  isPremium
                    ? "border-[#D4A36A] bg-[#261D17] text-[#E8DACB]"
                    : "border-[#946832] bg-[#EFE5D8] text-[#231A14]"
                }`}
              >
                <strong>Infusion:</strong> {bean.infusionNote}
              </div>
            )}

            <dl
              className={`mt-5 grid grid-cols-2 gap-4 border-y py-4 text-xs ${
                isPremium ? "border-[#F3EAE0]/12" : "border-[#231A14]/10"
              }`}
            >
              <div>
                <dt className={isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}>Varietal</dt>
                <dd className="mt-0.5 font-medium">{bean.varietal}</dd>
              </div>
              <div>
                <dt className={isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}>Process</dt>
                <dd className="mt-0.5 font-medium">{bean.process}</dd>
              </div>
              <div>
                <dt className={isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}>Roast Level</dt>
                <dd className="mt-0.5 font-medium">{bean.roastLevel}</dd>
              </div>
              <div>
                <dt className={isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}>Best Brewed As</dt>
                <dd className="mt-0.5 font-medium">{bean.recommendedFor}</dd>
              </div>
            </dl>

            {/* Tasting Notes */}
            <div className="mt-5 flex flex-wrap gap-1.5">
              {bean.tastingNotes.map((note) => (
                <span
                  key={note}
                  className={`px-2.5 py-1 text-xs ${
                    isPremium
                      ? "border border-[#D4A36A]/35 bg-[#261D17] text-[#F3EAE0]"
                      : "bg-[#EFE5D8] text-[#231A14]"
                  }`}
                >
                  {note}
                </span>
              ))}
            </div>

            {/* Weight & Grind Selectors */}
            <div className="mt-6 space-y-4">
              <div>
                <span
                  className={`block text-xs font-semibold tracking-[0.14em] uppercase ${
                    isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"
                  }`}
                >
                  Select Weight
                </span>
                <div className="mt-2 flex gap-2">
                  {bean.availableWeights.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(w)}
                      className={`min-h-11 flex-1 border px-3 py-2 text-sm font-medium transition-colors ${
                        weight === w
                          ? isPremium
                            ? "border-[#D4A36A] bg-[#D4A36A] text-[#1C1510]"
                            : "border-[#231A14] bg-[#231A14] text-[#F3EAE0]"
                          : isPremium
                            ? "border-[#F3EAE0]/20 text-[#F3EAE0] hover:border-[#D4A36A]"
                            : "border-[#231A14]/20 text-[#231A14] hover:border-[#231A14]"
                      }`}
                    >
                      {w}g
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-grind-select"
                  className={`block text-xs font-semibold tracking-[0.14em] uppercase ${
                    isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"
                  }`}
                >
                  Grind Size
                </label>
                <select
                  id="modal-grind-select"
                  value={grind}
                  onChange={(e) => setGrind(e.target.value as GrindOption)}
                  className={`mt-2 min-h-11 w-full border px-3.5 py-2 text-sm ${
                    isPremium
                      ? "border-[#F3EAE0]/20 bg-[#261D17] text-[#F3EAE0]"
                      : "border-[#231A14]/20 bg-white text-[#231A14]"
                  }`}
                >
                  {GRIND_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 pt-2">
              <div>
                <span className={`block text-xs ${isPremium ? "text-[#C4B3A2]" : "text-[#5C4A3D]"}`}>
                  Price ({weight}g)
                </span>
                <span className="font-display text-3xl font-semibold">
                  {formatIDR(bean.prices[weight])}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`min-h-12 px-7 py-3 text-sm font-semibold transition-colors ${
                  isPremium
                    ? "bg-[#B8864B] text-[#1C1510] hover:bg-[#D4A36A]"
                    : "bg-[#231A14] text-[#F3EAE0] hover:bg-[#946832]"
                }`}
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
