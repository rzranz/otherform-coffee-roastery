"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Coffee,
  Database,
  ExternalLink,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Package,
  Store,
  User,
} from "lucide-react";

export interface AdminNavProps {
  username: string;
  storageMode: "supabase" | "local";
  onLogout?: () => void;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/cms", label: "Catalogue CMS", icon: Package, exact: false },
  { href: "/admin/pos", label: "Roastery POS", icon: Store, exact: false },
];

export default function AdminNav({
  username,
  storageMode,
  onLogout,
}: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      onLogout?.();
      router.push("/admin");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#3A2C22] bg-[#1C1510] text-[#F3EAE0]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#D4A36A]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8864B]/40 bg-[#261D17] text-[#D4A36A]">
              <Coffee className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-semibold tracking-wide text-[#F3EAE0]">
                Other Form
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C4B3A2]">
                Admin Portal
              </span>
            </span>
          </Link>

          <nav aria-label="Admin navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#2E231B] text-[#D4A36A] ring-1 ring-[#B8864B]/40"
                      : "text-[#C4B3A2] hover:bg-[#261D17] hover:text-[#F3EAE0]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {storageMode === "supabase" ? (
            <span
              className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-2.5 py-1 text-xs font-medium text-emerald-300 sm:inline-flex"
              title="Connected to Supabase"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Supabase Connected</span>
            </span>
          ) : (
            <span
              className="hidden items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-950/60 px-2.5 py-1 text-xs font-medium text-amber-200 sm:inline-flex"
              title="Using local JSON fallback storage"
            >
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Local Fallback</span>
            </span>
          )}

          <span className="hidden items-center gap-1.5 rounded-full border border-[#3A2C22] bg-[#261D17] px-2.5 py-1 text-xs font-medium text-[#E5D7C6] lg:inline-flex">
            <User className="h-3.5 w-3.5 text-[#D4A36A]" aria-hidden="true" />
            <span>{username}</span>
          </span>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#3A2C22] bg-[#261D17] px-2.5 py-1.5 text-xs font-medium text-[#E5D7C6] transition-colors hover:border-[#B8864B]/50 hover:text-[#F3EAE0]"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#4A372B] bg-[#31251D] px-2.5 py-1.5 text-xs font-medium text-[#F3EAE0] transition-colors hover:border-[#B8864B] hover:bg-[#3B2C22] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5 text-[#D4A36A]" aria-hidden="true" />
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation row */}
      <div className="border-t border-[#2E231B] bg-[#221913] px-4 py-2 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <nav aria-label="Mobile admin navigation" className="flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#31251D] text-[#D4A36A] ring-1 ring-[#B8864B]/40"
                      : "text-[#C4B3A2] hover:bg-[#261D17] hover:text-[#F3EAE0]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              storageMode === "supabase"
                ? "border border-emerald-500/30 bg-emerald-950/60 text-emerald-300"
                : "border border-amber-500/35 bg-amber-950/60 text-amber-200"
            }`}
          >
            {storageMode === "supabase" ? "Supabase" : "Local"}
          </span>
        </div>
      </div>
    </header>
  );
}
