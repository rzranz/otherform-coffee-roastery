"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { PremiumReserve } from "@/components/PremiumReserve";
import { BeanDetailModal } from "@/components/BeanDetailModal";
import type { CoffeeBean } from "@/data/beans";

export default function ReservePage() {
  const [selectedBean, setSelectedBean] = useState<CoffeeBean | null>(null);

  return (
    <SiteShell darkNavbar>
      <PremiumReserve onInspectBean={setSelectedBean} />

      <section className="border-t border-[#F3EAE0]/12 bg-[#1C1510] py-16 text-[#F3EAE0]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div>
            <p className="font-display text-2xl text-[#F3EAE0]">
              Looking for everyday single origins or infused lots?
            </p>
            <p className="mt-1 text-sm text-[#C4B3A2]">
              Browse our complete roasting catalogue including 200g and 500g packs.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex min-h-11 shrink-0 items-center justify-center border border-[#D4A36A] px-6 py-2.5 text-sm font-medium text-[#D4A36A] transition-all duration-200 hover:bg-[#D4A36A] hover:text-[#1C1510]"
          >
            View Full Catalogue
          </Link>
        </div>
      </section>

      <BeanDetailModal bean={selectedBean} onClose={() => setSelectedBean(null)} />
    </SiteShell>
  );
}
