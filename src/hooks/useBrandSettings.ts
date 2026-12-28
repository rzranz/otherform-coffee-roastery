"use client";

import { useEffect, useState } from "react";
import type { BrandSettings } from "@/lib/store";

const INITIAL_BRAND: BrandSettings = {
  logoUrl: "/images/otherform-mark.png",
  logoAlt: "Other Form Coffee Roastery",
  logoHeight: 40,
  showWordmarkWithLogo: true,
};

let cachedSettings: BrandSettings | null = null;

export function useBrandSettings() {
  const [settings, setSettings] = useState<BrandSettings>(
    cachedSettings ?? INITIAL_BRAND
  );

  useEffect(() => {
    let active = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: BrandSettings } | null) => {
        if (!active || !data?.settings) return;
        cachedSettings = data.settings;
        setSettings(data.settings);
      })
      .catch(() => {
        // Keep default wordmark silently
      });
    return () => {
      active = false;
    };
  }, []);

  return settings;
}
