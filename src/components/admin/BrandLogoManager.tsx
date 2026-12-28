"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Image as ImageIcon, RotateCcw, Upload } from "lucide-react";
import type { BrandSettings } from "@/lib/store";

const MAX_CANVAS_WIDTH = 360;
const MAX_CANVAS_HEIGHT = 120;

interface ResizeResult {
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  resizedWidth: number;
  resizedHeight: number;
}

function resizeLogoFile(file: File): Promise<ResizeResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => {
      const src = reader.result as string;

      // SVG scales cleanly as vector without rasterization
      if (file.type === "image/svg+xml") {
        resolve({
          dataUrl: src,
          originalWidth: MAX_CANVAS_WIDTH,
          originalHeight: MAX_CANVAS_HEIGHT,
          resizedWidth: MAX_CANVAS_WIDTH,
          resizedHeight: MAX_CANVAS_HEIGHT,
        });
        return;
      }

      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;

        const ratio = Math.min(
          MAX_CANVAS_WIDTH / origW,
          MAX_CANVAS_HEIGHT / origH,
          1
        );
        const targetW = Math.max(1, Math.round(origW * ratio));
        const targetH = Math.max(1, Math.round(origH * ratio));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable."));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Preserve transparency using PNG
        const dataUrl = canvas.toDataURL("image/png");
        resolve({
          dataUrl,
          originalWidth: origW,
          originalHeight: origH,
          resizedWidth: targetW,
          resizedHeight: targetH,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function BrandLogoManager() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [settings, setSettings] = useState<BrandSettings>({
    logoUrl: null,
    logoAlt: "Other Form Coffee Roastery",
    logoHeight: 36,
    showWordmarkWithLogo: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resizeInfo, setResizeInfo] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: BrandSettings } | null) => {
        if (!active || !data?.settings) return;
        setSettings(data.settings);
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSavedOk(false);

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, WebP, or SVG).");
      return;
    }

    try {
      const result = await resizeLogoFile(file);
      setSettings((prev) => ({ ...prev, logoUrl: result.dataUrl }));
      if (file.type === "image/svg+xml") {
        setResizeInfo("Vector SVG ready (scales cleanly to navbar height).");
      } else {
        setResizeInfo(
          `Auto-resized from ${result.originalWidth}x${result.originalHeight}px to ${result.resizedWidth}x${result.resizedHeight}px.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSavedOk(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        settings?: BrandSettings;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save brand logo.");
      }
      if (data.settings) setSettings(data.settings);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save logo.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetLogo = async () => {
    setSaving(true);
    setError(null);
    setSavedOk(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, logoUrl: null }),
      });
      const data = (await res.json()) as {
        settings?: BrandSettings;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to remove logo.");
      }
      if (data.settings) setSettings(data.settings);
      setResizeInfo(null);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove logo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-8 border border-[#231A14]/15 bg-[#FAF6F0] p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#231A14]/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base italic text-[#946832]">
            Brand Identity
          </p>
          <h2 className="font-display text-2xl font-medium text-[#231A14]">
            Navbar &amp; Footer Logo
          </h2>
          <p className="mt-0.5 text-xs text-[#5C4A3D]">
            Uploaded logos are automatically resized to fit max {MAX_CANVAS_WIDTH}x
            {MAX_CANVAS_HEIGHT}px while preserving aspect ratio and transparency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            id="brand-logo-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || saving}
            className="inline-flex min-h-10 items-center gap-2 border border-[#231A14]/20 bg-[#EFE5D8] px-4 py-2 text-xs font-semibold text-[#231A14] transition-colors hover:border-[#946832] hover:bg-[#E7D8C5]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Logo
          </button>

          {settings.logoUrl && (
            <button
              type="button"
              onClick={handleResetLogo}
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#231A14]/15 px-3.5 py-2 text-xs font-medium text-[#5C4A3D] transition-colors hover:border-[#231A14] hover:text-[#231A14]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Use Text Only
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="inline-flex min-h-10 items-center gap-2 bg-[#1C1510] px-5 py-2 text-xs font-semibold text-[#F3EAE0] transition-colors hover:bg-[#946832] disabled:opacity-60"
          >
            {savedOk ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#D4A36A]" aria-hidden="true" />
                Saved
              </>
            ) : saving ? (
              "Saving..."
            ) : (
              "Save Logo"
            )}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 border border-red-800/30 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
        >
          {error}
        </p>
      )}

      {resizeInfo && (
        <p className="mt-4 border-l-2 border-[#946832] bg-[#EFE5D8]/70 px-3.5 py-2 text-xs text-[#231A14]">
          {resizeInfo} Click <strong>Save Logo</strong> to publish it to the storefront.
        </p>
      )}

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Live Dual Preview */}
        <div className="lg:col-span-7">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-[#5C4A3D] uppercase">
            Live Navbar Preview (Dark Walnut)
          </p>
          <div className="flex h-20 items-center justify-between border border-[#D4A36A]/25 bg-[#1C1510] px-5">
            <div className="flex items-center gap-3">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.logoAlt}
                  style={{ height: `${settings.logoHeight}px` }}
                  className="w-auto max-w-[160px] object-contain"
                />
              ) : (
                <span className="inline-flex h-9 w-9 items-center justify-center border border-[#F3EAE0]/20 text-[#C4B3A2]">
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              {(!settings.logoUrl || settings.showWordmarkWithLogo) && (
                <span className="flex flex-col leading-none">
                  <span className="font-display text-2xl font-medium tracking-[0.06em] text-[#F3EAE0]">
                    Other Form
                  </span>
                  <span className="mt-0.5 text-[10px] tracking-[0.24em] text-[#D4A36A] uppercase">
                    Coffee Roastery
                  </span>
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#C4B3A2]">
              Height: {settings.logoHeight}px
            </span>
          </div>
        </div>

        {/* Display Size & Wordmark Controls */}
        <div className="flex flex-col justify-center space-y-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="logo-height-slider"
                className="text-xs font-semibold tracking-[0.12em] text-[#5C4A3D] uppercase"
              >
                Display Height
              </label>
              <span className="text-xs font-semibold text-[#231A14]">
                {settings.logoHeight}px
              </span>
            </div>
            <input
              id="logo-height-slider"
              type="range"
              min={28}
              max={56}
              step={2}
              value={settings.logoHeight}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  logoHeight: Number(e.target.value),
                }))
              }
              className="mt-2 h-2 w-full accent-[#946832]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#5C4A3D]">
              <span>28px (Compact)</span>
              <span>40px (Balanced)</span>
              <span>56px (Tall)</span>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-[#231A14]">
            <input
              type="checkbox"
              checked={settings.showWordmarkWithLogo}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  showWordmarkWithLogo: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#946832]"
            />
            <span>Show &quot;Other Form&quot; text next to logo</span>
          </label>
        </div>
      </div>
    </section>
  );
}
