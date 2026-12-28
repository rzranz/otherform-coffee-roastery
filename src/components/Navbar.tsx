"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useBrandSettings } from "@/hooks/useBrandSettings";

const NAV_LINKS = [
  { href: "/story", label: "Our Story" },
  { href: "/reserve", label: "The Reserve" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/brew-guide", label: "Brew Guide" },
];

interface NavbarProps {
  solid?: boolean;
}

export function Navbar({ solid = false }: NavbarProps) {
  const pathname = usePathname();
  const { totalItems, openCart, pulseKey } = useCart();
  const brand = useBrandSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const useSolidBg = solid || scrolled || pathname !== "/";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        useSolidBg
          ? "border-b border-[#F3EAE0]/12 bg-[#1C1510]/95 text-[#F3EAE0]"
          : "bg-gradient-to-b from-[#1C1510]/85 via-[#1C1510]/45 to-transparent text-[#F3EAE0]"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group flex items-center gap-3 leading-none focus-visible:outline-offset-4"
          aria-label="Other Form Home"
        >
          {brand.logoUrl && (
            <img
              src={brand.logoUrl}
              alt={brand.logoAlt || "Other Form Coffee Roastery"}
              style={{ height: `${brand.logoHeight}px` }}
              className="w-auto max-w-[160px] shrink-0 object-contain"
            />
          )}
          {(!brand.logoUrl || brand.showWordmarkWithLogo) && (
            <span className="flex flex-col leading-none">
              <span className="font-display text-2xl font-medium tracking-[0.06em] text-[#F3EAE0] transition-colors duration-200 group-hover:text-[#D4A36A] sm:text-[1.7rem]">
                Other Form
              </span>
              <span className="mt-0.5 text-[10px] tracking-[0.24em] text-[#D4A36A] uppercase">
                Coffee Roastery
              </span>
            </span>
          )}
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={isActive ? "true" : "false"}
                className={`editorial-link text-sm font-medium tracking-wide transition-colors duration-200 ${
                  isActive
                    ? "text-[#D4A36A]"
                    : "text-[#F3EAE0]/85 hover:text-[#D4A36A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCart}
            className="inline-flex min-h-11 items-center gap-2.5 border border-[#F3EAE0]/25 bg-[#261D17]/80 px-4 py-2 text-sm font-medium text-[#F3EAE0] transition-all duration-200 hover:border-[#D4A36A] hover:text-[#D4A36A] active:scale-[0.97]"
            aria-label={`Open roasting bag with ${totalItems} items`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span
              key={pulseKey}
              className={`inline-flex h-5 min-w-5 items-center justify-center bg-[#B8864B] px-1.5 text-xs font-semibold text-[#1C1510] ${
                pulseKey > 0 ? "animate-bag-pop" : ""
              }`}
            >
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#F3EAE0]/20 text-[#F3EAE0] transition-colors hover:border-[#D4A36A] md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="animate-fade-in border-t border-[#F3EAE0]/12 bg-[#1C1510] px-6 py-5 md:hidden"
        >
          <ul className="flex flex-col gap-2">
            <li>
              <Link
                href="/"
                className={`block py-3 text-base font-medium transition-colors ${
                  pathname === "/" ? "text-[#D4A36A]" : "text-[#F3EAE0] hover:text-[#D4A36A]"
                }`}
              >
                Home
              </Link>
            </li>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`block py-3 text-base font-medium transition-colors ${
                    pathname === link.href
                      ? "text-[#D4A36A]"
                      : "text-[#F3EAE0] hover:text-[#D4A36A]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
