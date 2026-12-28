"use client";

import React, { useState } from "react";

interface BrewRecipe {
  id: string;
  label: string;
  idealFor: string;
  ratio: number;
  ratioLabel: string;
  tempC: string;
  grind: string;
  brewTime: string;
  steps: string[];
}

const BREW_RECIPES: BrewRecipe[] = [
  {
    id: "v60",
    label: "V60 Pour Over",
    idealFor: "Premium Reserve & Floral Infused Lots",
    ratio: 16,
    ratioLabel: "1 : 16",
    tempC: "92°C",
    grind: "Medium-Fine",
    brewTime: "2:45 - 3:05",
    steps: [
      "Rinse paper filter with hot water to warm the carafe.",
      "Bloom with 3x coffee weight in water for 40 seconds.",
      "Pour in two calm concentric pulses to reach target water weight.",
    ],
  },
  {
    id: "japanese-iced",
    label: "Japanese Iced Filter",
    idealFor: "Kintamani Lychee & Huila Peach-Jasmine Infused",
    ratio: 15,
    ratioLabel: "1 : 15 (60% hot / 40% ice)",
    tempC: "93°C",
    grind: "Medium-Fine",
    brewTime: "2:20 - 2:40",
    steps: [
      "Place 40% of total water weight as clear ice cubes in the server.",
      "Bloom with 2.5x coffee weight in hot water for 35 seconds.",
      "Pour remaining hot water steadily directly onto the bed and swirl over ice.",
    ],
  },
  {
    id: "espresso",
    label: "Modern Espresso",
    idealFor: "Brazil Mogiana, Java Preanger & Gayo Reserve",
    ratio: 2,
    ratioLabel: "1 : 2 yield",
    tempC: "93°C",
    grind: "Fine",
    brewTime: "27 - 32 sec",
    steps: [
      "Distribute evenly and tamp level with firm, consistent pressure.",
      "Aim for first drops around 6 to 8 seconds of extraction.",
      "Stop shot at 2x yield weight for syrupy sweetness and balanced crema.",
    ],
  },
  {
    id: "french-press",
    label: "French Press",
    idealFor: "Flores Bajawa & Toraja Sapan Valley",
    ratio: 15,
    ratioLabel: "1 : 15",
    tempC: "94°C",
    grind: "Coarse",
    brewTime: "4:00",
    steps: [
      "Pour all water over coarse grounds to saturate evenly.",
      "At 4:00, gently break the crust and skim surface foam.",
      "Press slowly and decant immediately to prevent over-extraction.",
    ],
  },
];

export function BrewGuide() {
  const [recipeId, setRecipeId] = useState<string>("v60");
  const [dose, setDose] = useState<number>(15);

  const recipe = BREW_RECIPES.find((r) => r.id === recipeId) ?? BREW_RECIPES[0];
  const totalWater = Math.round(dose * recipe.ratio);
  const bloomWater = Math.round(dose * 3);
  const iceWeight = recipe.id === "japanese-iced" ? Math.round(totalWater * 0.4) : 0;
  const hotWater = recipe.id === "japanese-iced" ? totalWater - iceWeight : totalWater;

  return (
    <section
      id="brew-guide"
      className="min-h-[82vh] bg-[#EFE5D8] pt-24 pb-24 sm:pt-28 sm:pb-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-display text-lg italic text-[#946832]">
              Roastery Brew Guide
            </p>
            <h2 className="font-display mt-2 text-4xl leading-[1.1] font-normal text-[#231A14] sm:text-5xl">
              Dial in your cup at home.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C4A3D] sm:text-base">
              Choose your brewing method and adjust your coffee dose to calculate the exact water
              weight, temperature, and pour cadence recommended by our roasters.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <span className="block text-xs font-semibold tracking-[0.16em] text-[#5C4A3D] uppercase">
                  1. Brewing Method
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {BREW_RECIPES.map((item) => {
                    const active = item.id === recipe.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRecipeId(item.id)}
                        className={`min-h-11 border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? "border-[#231A14] bg-[#231A14] text-[#F3EAE0]"
                            : "border-[#231A14]/15 bg-[#FAF6F0] text-[#231A14] hover:border-[#946832]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="dose-slider"
                    className="text-xs font-semibold tracking-[0.16em] text-[#5C4A3D] uppercase"
                  >
                    2. Coffee Dose
                  </label>
                  <span className="font-display text-2xl font-semibold text-[#231A14]">
                    {dose}g
                  </span>
                </div>
                <input
                  id="dose-slider"
                  type="range"
                  min={12}
                  max={30}
                  step={1}
                  value={dose}
                  onChange={(e) => setDose(Number(e.target.value))}
                  className="mt-3 h-2 w-full accent-[#946832]"
                />
                <div className="mt-2 flex justify-between text-xs text-[#5C4A3D]">
                  <span>12g (Single)</span>
                  <span>18g (Standard)</span>
                  <span>30g (Carafe)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#231A14]/15 bg-[#FAF6F0] p-6 sm:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#231A14]/12 pb-5">
                <h3 className="font-display text-3xl text-[#231A14]">{recipe.label}</h3>
                <span className="text-xs font-medium text-[#946832]">
                  Ideal for: {recipe.idealFor}
                </span>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#5C4A3D] uppercase">
                    {recipe.id === "espresso" ? "Target Yield" : "Total Water"}
                  </dt>
                  <dd className="font-display mt-1 text-3xl font-semibold text-[#231A14]">
                    {totalWater}g
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#5C4A3D] uppercase">
                    Temperature
                  </dt>
                  <dd className="font-display mt-1 text-3xl font-semibold text-[#231A14]">
                    {recipe.tempC}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#5C4A3D] uppercase">
                    Ratio
                  </dt>
                  <dd className="font-display mt-1 text-2xl font-semibold text-[#231A14]">
                    {recipe.ratioLabel.split(" ")[0]} {recipe.ratioLabel.split(" ")[1]}{" "}
                    {recipe.ratioLabel.split(" ")[2]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-[0.14em] text-[#5C4A3D] uppercase">
                    Time
                  </dt>
                  <dd className="font-display mt-1 text-2xl font-semibold text-[#231A14]">
                    {recipe.brewTime}
                  </dd>
                </div>
              </dl>

              {recipe.id === "japanese-iced" && (
                <div className="mt-5 border-l-2 border-[#946832] bg-[#EFE5D8] px-4 py-3 text-sm text-[#231A14]">
                  Split target: <strong>{hotWater}g hot water</strong> brewed over{" "}
                  <strong>{iceWeight}g clear ice</strong>.
                </div>
              )}

              {recipe.id === "v60" && (
                <div className="mt-5 border-l-2 border-[#946832] bg-[#EFE5D8] px-4 py-3 text-sm text-[#231A14]">
                  First bloom pour: <strong>{bloomWater}g</strong> of water for 40 seconds, then
                  continue gently to <strong>{totalWater}g</strong>.
                </div>
              )}

              <ol className="mt-7 space-y-3 border-t border-[#231A14]/12 pt-6">
                {recipe.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3.5 text-sm text-[#5C4A3D]">
                    <span className="font-display text-lg font-semibold text-[#946832]">
                      0{index + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
