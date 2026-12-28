"use client";

import React from "react";
import Link from "next/link";
import { useBrandSettings } from "@/hooks/useBrandSettings";

export function Footer() {
  const brand = useBrandSettings();

  return (
    <footer className="bg-[#1C1510] text-[#F3EAE0]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-10 border-b border-[#F3EAE0]/12 pb-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/" className="inline-flex items-center gap-3.5">
              {brand.logoUrl && (
                <img
                  src={brand.logoUrl}
                  alt={brand.logoAlt || "Other Form Coffee Roastery"}
                  style={{ height: `${Math.min(brand.logoHeight + 4, 56)}px` }}
                  className="w-auto max-w-[180px] shrink-0 object-contain"
                />
              )}
              {(!brand.logoUrl || brand.showWordmarkWithLogo) && (
                <span>
                  <p className="font-display text-3xl font-medium tracking-[0.04em] text-[#F3EAE0] transition-colors hover:text-[#D4A36A]">
                    Other Form
                  </p>
                  <p className="mt-1 text-[11px] tracking-[0.22em] text-[#D4A36A] uppercase">
                    Specialty Coffee Roastery
                  </p>
                </span>
              )}
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C4B3A2]">
              Small-batch single origins, botanical infusions, and numbered specialty reserves
              roasted with patience and warmth.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#D4A36A] uppercase">
              Navigate
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C4B3A2]">
              <li>
                <Link href="/story" className="editorial-link transition-colors hover:text-[#F3EAE0]">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/reserve" className="editorial-link transition-colors hover:text-[#F3EAE0]">
                  The Reserve Collection
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="editorial-link transition-colors hover:text-[#F3EAE0]">
                  Full Bean Catalogue
                </Link>
              </li>
              <li>
                <Link href="/brew-guide" className="editorial-link transition-colors hover:text-[#F3EAE0]">
                  Brew Guide Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#D4A36A] uppercase">
              Roastery Contact
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C4B3A2]">
              <li>
                <span className="leading-relaxed">
                  Jl. Neglawarna No.20 Komplek Neglasari 1, Pasanggrahan, Ujung Berung
                </span>
              </li>
              <li>
                <span>Small-batch roastery &amp; direct bean orders</span>
              </li>
              <li>
                <a
                  href="https://wa.me/6287777913577"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D4A36A] underline underline-offset-4 transition-colors hover:text-[#F3EAE0]"
                >
                  WhatsApp: +62 877-7791-3577
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/otherformcoffee"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C4B3A2] underline underline-offset-4 transition-colors hover:text-[#D4A36A]"
                >
                  Instagram: @otherformcoffee
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-[#C4B3A2] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Other Form Coffee Roastery. All rights reserved.</p>
          <p>Crafted in warm walnut &amp; small batches.</p>
        </div>
      </div>
    </footer>
  );
}
