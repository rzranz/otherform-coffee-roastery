"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatIDR } from "@/data/beans";

// Official Other Form WhatsApp number (international format without +)
const WHATSAPP_NUMBER = "6287777913577";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [submittingWa, setSubmittingWa] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const buildOrderMessage = (orderRef?: string) => {
    const lines = [
      "Hello Other Form Roastery, I would like to place a bean order:",
      ...(orderRef ? [`Order Ref: ${orderRef}`] : []),
      "",
      ...items.map((item, idx) => {
        const tierLabel = item.bean.tier === "premium" ? "[Reserve]" : "[Regular]";
        return `${idx + 1}. ${tierLabel} ${item.bean.name} | ID: ${item.bean.id} (${item.bean.lotCode}) | ${item.weight}g, ${item.grind} x${item.quantity} = ${formatIDR(item.unitPrice * item.quantity)}`;
      }),
      "",
      `Estimated Subtotal: ${formatIDR(subtotal)}`,
    ];

    if (customerName.trim()) {
      lines.push(`Name: ${customerName.trim()}`);
    }
    if (notes.trim()) {
      lines.push(`Notes: ${notes.trim()}`);
    }
    lines.push("", "Please confirm availability and shipping details. Thank you.");
    return lines.join("\n");
  };

  const handleWhatsAppCheckout = async () => {
    if (submittingWa || items.length === 0) return;
    setSubmittingWa(true);
    let orderRef: string | undefined;

    try {
      const res = await fetch("/api/orders/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim() || "WhatsApp Customer",
          notes: notes.trim(),
          items: items.map((item) => ({
            beanId: item.bean.id,
            weight: item.weight,
            grind: item.grind,
            quantity: item.quantity,
          })),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order?: { orderNumber?: string } };
        orderRef = data.order?.orderNumber;
      }
    } catch {
      // Still open WhatsApp even if logging fails
    } finally {
      setSubmittingWa(false);
    }

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      buildOrderMessage(orderRef)
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-[#1C1510]/70"
      role="dialog"
      aria-modal="true"
      aria-label="Roasting Bag"
      onClick={closeCart}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-[#FAF6F0] text-[#231A14] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#231A14]/12 px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#231A14]">
              Your Roasting Bag
            </h2>
            <p className="text-xs text-[#5C4A3D]">
              Roasted to order &middot; Checkout via WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="inline-flex h-11 w-11 items-center justify-center border border-[#231A14]/15 text-[#231A14] transition-colors hover:border-[#231A14]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-display text-2xl text-[#231A14]">Your bag is empty.</p>
              <p className="mt-2 max-w-xs text-sm text-[#5C4A3D]">
                Select any Reserve micro-lot, botanical infused bean, or regular origin to begin
                building your order.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 min-h-11 bg-[#231A14] px-6 py-2.5 text-sm font-medium text-[#F3EAE0] transition-colors hover:bg-[#946832]"
              >
                Browse Beans
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#231A14]/10">
              {items.map((item) => (
                <li key={item.key} className="py-4 first:pt-0">
                  <div className="flex gap-4">
                    <img
                      src={item.bean.image}
                      alt={item.bean.name}
                      width={80}
                      height={80}
                      className="h-20 w-20 shrink-0 object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`text-[10px] font-semibold tracking-[0.16em] uppercase ${
                              item.bean.tier === "premium"
                                ? "text-[#946832]"
                                : "text-[#5C4A3D]"
                            }`}
                          >
                            {item.bean.tier === "premium" ? "Premium Reserve" : "Regular Line"}
                          </span>
                          <h3 className="font-display text-lg font-medium leading-tight text-[#231A14]">
                            {item.bean.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.bean.name}`}
                          className="p-1.5 text-[#5C4A3D] transition-colors hover:text-[#231A14]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-[#5C4A3D]">
                        {item.weight}g &middot; {item.grind}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#231A14]/15">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="inline-flex h-9 w-9 items-center justify-center text-[#231A14] hover:bg-[#EFE5D8]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="inline-flex h-9 w-9 items-center justify-center text-[#231A14] hover:bg-[#EFE5D8]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-display text-lg font-semibold text-[#231A14]">
                          {formatIDR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Checkout Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#231A14]/12 bg-[#EFE5D8]/70 px-6 py-5">
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="cart-name"
                  className="block text-[11px] font-semibold tracking-[0.14em] text-[#5C4A3D] uppercase"
                >
                  Your Name (optional)
                </label>
                <input
                  id="cart-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Raka"
                  className="mt-1 min-h-10 w-full border border-[#231A14]/15 bg-[#FAF6F0] px-3 py-2 text-sm text-[#231A14]"
                />
              </div>
              <div>
                <label
                  htmlFor="cart-notes"
                  className="block text-[11px] font-semibold tracking-[0.14em] text-[#5C4A3D] uppercase"
                >
                  Roast / Delivery Notes (optional)
                </label>
                <input
                  id="cart-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Rested 5 days, gift wrap for Reserve tin"
                  className="mt-1 min-h-10 w-full border border-[#231A14]/15 bg-[#FAF6F0] px-3 py-2 text-sm text-[#231A14]"
                />
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#231A14]/12 pt-4">
              <span className="text-sm font-medium text-[#5C4A3D]">Estimated Subtotal</span>
              <span className="font-display text-2xl font-semibold text-[#231A14]">
                {formatIDR(subtotal)}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => void handleWhatsAppCheckout()}
                disabled={submittingWa}
                className="min-h-12 w-full bg-[#1C1510] px-5 py-3 text-sm font-semibold text-[#F3EAE0] transition-colors hover:bg-[#946832] disabled:opacity-60"
              >
                {submittingWa ? "Recording Order & Opening WhatsApp..." : "Order via WhatsApp"}
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-[#231A14]/20 bg-[#FAF6F0] px-4 py-2 text-xs font-medium text-[#231A14] transition-colors hover:border-[#231A14]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#946832]" aria-hidden="true" />
                      Order Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Order Text
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="min-h-11 border border-[#231A14]/15 px-4 py-2 text-xs font-medium text-[#5C4A3D] transition-colors hover:border-[#231A14] hover:text-[#231A14]"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
