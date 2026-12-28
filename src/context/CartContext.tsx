"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import type { CoffeeBean, GrindOption, WeightOption } from "@/data/beans";

export interface CartItem {
  key: string;
  bean: CoffeeBean;
  weight: WeightOption;
  grind: GrindOption;
  quantity: number;
  unitPrice: number;
}

export interface CartToast {
  id: number;
  beanName: string;
  weight: WeightOption;
  tier: CoffeeBean["tier"];
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    bean: CoffeeBean,
    weight: WeightOption,
    grind: GrindOption,
    options?: { openDrawer?: boolean }
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  toast: CartToast | null;
  dismissToast: () => void;
  pulseKey: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "otherform_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<CartToast | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const addItem = (
    bean: CoffeeBean,
    weight: WeightOption,
    grind: GrindOption,
    options?: { openDrawer?: boolean }
  ) => {
    const key = `${bean.id}__${weight}__${grind}`;
    const unitPrice = bean.prices[weight];

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, bean, weight, grind, quantity: 1, unitPrice }];
    });

    setPulseKey((k) => k + 1);

    if (options?.openDrawer) {
      setIsOpen(true);
      setToast(null);
      return;
    }

    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({
      id: Date.now(),
      beanName: bean.name,
      weight,
      tier: bean.tier,
    });
    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const updateQuantity = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => {
          setToast(null);
          setIsOpen(true);
        },
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        toast,
        dismissToast: () => setToast(null),
        pulseKey,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
