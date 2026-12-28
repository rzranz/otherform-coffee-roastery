"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";

interface SiteShellProps {
  children: React.ReactNode;
  darkNavbar?: boolean;
}

export function SiteShell({ children, darkNavbar = false }: SiteShellProps) {
  const { toast, dismissToast, openCart } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-[#F6EFE6] text-[#231A14]">
      <Navbar solid={darkNavbar} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />

      {/* Tactile Add-to-Bag Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="animate-toast-up fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-3.5 border border-[#D4A36A]/45 bg-[#1C1510] px-4 py-3.5 text-[#F3EAE0] shadow-xl sm:right-8 sm:bottom-8"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[#B8864B] text-[#1C1510]">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#F3EAE0]">
              {toast.beanName}
            </p>
            <p className="text-xs text-[#C4B3A2]">
              {toast.weight}g added to your roasting bag
            </p>
          </div>
          <button
            type="button"
            onClick={openCart}
            className="shrink-0 text-xs font-semibold text-[#D4A36A] underline underline-offset-4 transition-colors hover:text-[#F3EAE0]"
          >
            View Bag
          </button>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="p-1 text-[#C4B3A2] transition-colors hover:text-[#F3EAE0]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
