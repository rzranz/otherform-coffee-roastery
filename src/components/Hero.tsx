import React from "react";
import Link from "next/link";

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[92vh] items-end overflow-hidden bg-[#1C1510] pt-24 pb-16 sm:pb-24"
    >
      <img
        src="/images/hero-roastery.jpg"
        alt="Warm walnut wood coffee bar at Other Form Roastery with freshly roasted beans and pour-over carafe in morning sunlight"
        width={1920}
        height={1080}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-75 transition-transform duration-1000 ease-out"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-[#1C1510]/55 to-[#1C1510]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1C1510]/85 via-[#1C1510]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="animate-modal-rise max-w-2xl">
          <h1 className="font-display text-5xl leading-[1.04] font-normal tracking-tight text-[#F3EAE0] sm:text-6xl lg:text-[4.6rem]">
            Coffee, reshaped by heat, wood, and time.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#E3D5C5] sm:text-lg">
            At Other Form, we roast single-origin harvests, botanical infused lots, and rare
            specialty reserves in deliberate small batches so every cup reveals its truest character.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/reserve"
              className="inline-flex min-h-12 items-center justify-center bg-[#B8864B] px-7 py-3 text-sm font-semibold tracking-wide text-[#1C1510] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D4A36A] active:scale-[0.98]"
            >
              View Reserve Collection
            </Link>
            <Link
              href="/catalogue"
              className="inline-flex min-h-12 items-center justify-center border border-[#F3EAE0]/35 bg-[#1C1510]/45 px-7 py-3 text-sm font-medium tracking-wide text-[#F3EAE0] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4A36A] hover:text-[#D4A36A] active:scale-[0.98]"
            >
              Browse All Beans
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
