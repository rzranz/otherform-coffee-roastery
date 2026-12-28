"use client";

import { useEffect, useState } from "react";
import { COFFEE_BEANS, type CoffeeBean } from "@/data/beans";

export function useBeans() {
  const [beans, setBeans] = useState<CoffeeBean[]>(COFFEE_BEANS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    async function loadBeans() {
      try {
        const res = await fetch("/api/beans", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data?.beans;
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          setBeans(list);
        }
      } catch {
        // Keep seeded COFFEE_BEANS fallback on network failure
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBeans();

    return () => {
      cancelled = true;
    };
  }, []);

  return { beans, loading };
}
