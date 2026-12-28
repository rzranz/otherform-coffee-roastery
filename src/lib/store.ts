import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { COFFEE_BEANS, type CoffeeBean, type GrindOption, type WeightOption } from "@/data/beans";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";

export interface PosOrderItem {
  beanId: string;
  beanName: string;
  tier: CoffeeBean["tier"];
  weight: WeightOption;
  grind: GrindOption;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export type PaymentMethod = "Cash" | "QRIS" | "Transfer" | "Card";

export interface PosOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discount: number;
  total: number;
  amountPaid: number;
  changeAmount: number;
  notes: string;
  items: PosOrderItem[];
  createdBy: string;
  createdAt: string;
}

export interface BrandSettings {
  logoUrl: string | null;
  logoAlt: string;
  logoHeight: number; // 28 to 56 px
  showWordmarkWithLogo: boolean;
}

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  logoUrl: "/images/otherform-mark.png",
  logoAlt: "Other Form Coffee Roastery",
  logoHeight: 40,
  showWordmarkWithLogo: true,
};

interface LocalDb {
  beans: CoffeeBean[];
  orders: PosOrder[];
  brand?: BrandSettings;
}

const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join("/tmp", "otherform-local-db.json")
  : path.join(process.cwd(), "data", "local-db.json");

let memoryFallbackDb: LocalDb | null = null;

function seedDefaultBeans(): CoffeeBean[] {
  return COFFEE_BEANS.map((b) => ({
    ...b,
    stockGrams: b.tier === "premium" ? 3000 : 10000,
    isActive: true,
  }));
}

async function readLocalDb(): Promise<LocalDb> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalDb;
    if (Array.isArray(parsed.beans) && Array.isArray(parsed.orders)) {
      return parsed;
    }
  } catch {
    // Initialize fresh local DB
  }
  if (memoryFallbackDb) return memoryFallbackDb;
  const initial: LocalDb = {
    beans: seedDefaultBeans(),
    orders: [],
    brand: { ...DEFAULT_BRAND_SETTINGS },
  };
  memoryFallbackDb = initial;
  await writeLocalDb(initial);
  return initial;
}

async function writeLocalDb(db: LocalDb): Promise<void> {
  memoryFallbackDb = db;
  try {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Keep in-memory fallback on read-only filesystems
  }
}

// Map Supabase snake_case row <-> CoffeeBean camelCase
interface BeanRow {
  id: string;
  lot_code: string;
  name: string;
  origin: string;
  region: string;
  altitude: string;
  varietal: string;
  process: string;
  roast_level: CoffeeBean["roastLevel"];
  tier: CoffeeBean["tier"];
  series: CoffeeBean["series"];
  infusion_note: string | null;
  tasting_notes: string[];
  story: string;
  recommended_for: string;
  image: string;
  prices: Record<WeightOption, number>;
  available_weights: WeightOption[];
  sensory: CoffeeBean["sensory"];
  availability: CoffeeBean["availability"];
  stock_grams: number;
  is_active: boolean;
}

function rowToBean(row: BeanRow): CoffeeBean {
  return {
    id: row.id,
    lotCode: row.lot_code,
    name: row.name,
    origin: row.origin,
    region: row.region,
    altitude: row.altitude,
    varietal: row.varietal,
    process: row.process,
    roastLevel: row.roast_level,
    tier: row.tier,
    series: row.series,
    infusionNote: row.infusion_note ?? undefined,
    tastingNotes: Array.isArray(row.tasting_notes) ? row.tasting_notes : [],
    story: row.story,
    recommendedFor: row.recommended_for,
    image: row.image,
    prices: row.prices,
    availableWeights: row.available_weights,
    sensory: row.sensory,
    availability: row.availability,
    stockGrams: row.stock_grams,
    isActive: row.is_active,
  };
}

function beanToRow(bean: CoffeeBean): BeanRow {
  return {
    id: bean.id,
    lot_code: bean.lotCode,
    name: bean.name,
    origin: bean.origin,
    region: bean.region,
    altitude: bean.altitude,
    varietal: bean.varietal,
    process: bean.process,
    roast_level: bean.roastLevel,
    tier: bean.tier,
    series: bean.series,
    infusion_note: bean.infusionNote || null,
    tasting_notes: bean.tastingNotes,
    story: bean.story,
    recommended_for: bean.recommendedFor,
    image: bean.image,
    prices: bean.prices,
    available_weights: bean.availableWeights,
    sensory: bean.sensory,
    availability: bean.availability,
    stock_grams: bean.stockGrams ?? 5000,
    is_active: bean.isActive ?? true,
  };
}

export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export async function listBeans(includeInactive = false): Promise<CoffeeBean[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    let query = supabase
      .from("beans")
      .select("*")
      .order("tier", { ascending: true })
      .order("lot_code", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) {
      throw new Error(`Supabase listBeans failed: ${error.message}`);
    }
    return (data as BeanRow[]).map(rowToBean);
  }

  const db = await readLocalDb();
  return includeInactive
    ? db.beans
    : db.beans.filter((b) => b.isActive !== false);
}

export async function createBean(bean: CoffeeBean): Promise<CoffeeBean> {
  const normalized: CoffeeBean = {
    ...bean,
    stockGrams: bean.stockGrams ?? 5000,
    isActive: bean.isActive ?? true,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("beans")
      .insert(beanToRow(normalized))
      .select("*")
      .single();
    if (error) {
      throw new Error(`Supabase createBean failed: ${error.message}`);
    }
    return rowToBean(data as BeanRow);
  }

  const db = await readLocalDb();
  if (db.beans.some((b) => b.id === normalized.id)) {
    throw new Error("A bean with this ID already exists.");
  }
  db.beans.unshift(normalized);
  await writeLocalDb(db);
  return normalized;
}

export async function updateBean(
  id: string,
  patch: Partial<CoffeeBean>
): Promise<CoffeeBean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: existing, error: fetchErr } = await supabase
      .from("beans")
      .select("*")
      .eq("id", id)
      .single();
    if (fetchErr || !existing) {
      throw new Error("Bean not found.");
    }
    const merged: CoffeeBean = { ...rowToBean(existing as BeanRow), ...patch, id };
    const { data, error } = await supabase
      .from("beans")
      .update(beanToRow(merged))
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      throw new Error(`Supabase updateBean failed: ${error.message}`);
    }
    return rowToBean(data as BeanRow);
  }

  const db = await readLocalDb();
  const idx = db.beans.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error("Bean not found.");
  const merged: CoffeeBean = { ...db.beans[idx], ...patch, id };
  db.beans[idx] = merged;
  await writeLocalDb(db);
  return merged;
}

export async function deleteBean(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("beans").delete().eq("id", id);
    if (error) {
      throw new Error(`Supabase deleteBean failed: ${error.message}`);
    }
    return;
  }

  const db = await readLocalDb();
  db.beans = db.beans.filter((b) => b.id !== id);
  await writeLocalDb(db);
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  payment_method: PaymentMethod;
  subtotal: number;
  discount: number;
  total: number;
  amount_paid: number;
  change_amount: number;
  notes: string;
  items: PosOrderItem[];
  created_by: string;
  created_at: string;
}

function rowToOrder(row: OrderRow): PosOrder {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    paymentMethod: row.payment_method,
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    amountPaid: row.amount_paid,
    changeAmount: row.change_amount,
    notes: row.notes || "",
    items: Array.isArray(row.items) ? row.items : [],
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

export async function listPosOrders(limit = 50): Promise<PosOrder[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("pos_orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      throw new Error(`Supabase listPosOrders failed: ${error.message}`);
    }
    return (data as OrderRow[]).map(rowToOrder);
  }

  const db = await readLocalDb();
  return db.orders.slice(0, limit);
}

export async function createPosOrder(input: {
  customerName: string;
  paymentMethod: PaymentMethod;
  discount: number;
  amountPaid: number;
  notes: string;
  items: PosOrderItem[];
  createdBy: string;
}): Promise<PosOrder> {
  const subtotal = input.items.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = Math.max(0, Math.min(input.discount, subtotal));
  const total = subtotal - discount;
  const amountPaid = input.paymentMethod === "Cash" ? Math.max(input.amountPaid, total) : total;
  const changeAmount = Math.max(0, amountPaid - total);

  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
  const orderNumber = `OF-${stamp}`;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("pos_orders")
      .insert({
        order_number: orderNumber,
        customer_name: input.customerName.trim() || "Walk-in Guest",
        payment_method: input.paymentMethod,
        subtotal,
        discount,
        total,
        amount_paid: amountPaid,
        change_amount: changeAmount,
        notes: input.notes.trim(),
        items: input.items,
        created_by: input.createdBy,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Supabase createPosOrder failed: ${error.message}`);
    }

    // Deduct stock in Supabase for each purchased item
    for (const item of input.items) {
      const { data: beanRow } = await supabase
        .from("beans")
        .select("stock_grams")
        .eq("id", item.beanId)
        .single();
      if (beanRow && typeof beanRow.stock_grams === "number") {
        const nextStock = Math.max(0, beanRow.stock_grams - item.weight * item.quantity);
        await supabase
          .from("beans")
          .update({ stock_grams: nextStock })
          .eq("id", item.beanId);
      }
    }

    return rowToOrder(data as OrderRow);
  }

  const db = await readLocalDb();
  const order: PosOrder = {
    id: crypto.randomUUID(),
    orderNumber,
    customerName: input.customerName.trim() || "Walk-in Guest",
    paymentMethod: input.paymentMethod,
    subtotal,
    discount,
    total,
    amountPaid,
    changeAmount,
    notes: input.notes.trim(),
    items: input.items,
    createdBy: input.createdBy,
    createdAt: now.toISOString(),
  };

  db.orders.unshift(order);

  // Deduct stock in local DB
  for (const item of input.items) {
    const bean = db.beans.find((b) => b.id === item.beanId);
    if (bean) {
      const current = bean.stockGrams ?? 5000;
      bean.stockGrams = Math.max(0, current - item.weight * item.quantity);
    }
  }

  await writeLocalDb(db);
  return order;
}

export async function createWhatsAppOrder(input: {
  customerName: string;
  notes: string;
  items: PosOrderItem[];
}): Promise<PosOrder> {
  const subtotal = input.items.reduce((sum, item) => sum + item.lineTotal, 0);
  const total = subtotal;

  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
  const orderNumber = `WA-${stamp}`;
  const noteText = input.notes.trim()
    ? `[WhatsApp Order] ${input.notes.trim()}`
    : "[WhatsApp Order] Incoming storefront checkout";

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("pos_orders")
      .insert({
        order_number: orderNumber,
        customer_name: input.customerName.trim() || "WhatsApp Customer",
        payment_method: "Transfer",
        subtotal,
        discount: 0,
        total,
        amount_paid: 0,
        change_amount: 0,
        notes: noteText,
        items: input.items,
        created_by: "WhatsApp Web",
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Supabase createWhatsAppOrder failed: ${error.message}`);
    }
    return rowToOrder(data as OrderRow);
  }

  const db = await readLocalDb();
  const order: PosOrder = {
    id: crypto.randomUUID(),
    orderNumber,
    customerName: input.customerName.trim() || "WhatsApp Customer",
    paymentMethod: "Transfer",
    subtotal,
    discount: 0,
    total,
    amountPaid: 0,
    changeAmount: 0,
    notes: noteText,
    items: input.items,
    createdBy: "WhatsApp Web",
    createdAt: now.toISOString(),
  };

  db.orders.unshift(order);
  await writeLocalDb(db);
  return order;
}

export async function getBrandSettings(): Promise<BrandSettings> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "brand")
      .single();
    if (!error && data?.value && typeof data.value === "object") {
      return {
        ...DEFAULT_BRAND_SETTINGS,
        ...(data.value as Partial<BrandSettings>),
      };
    }
    return { ...DEFAULT_BRAND_SETTINGS };
  }

  const db = await readLocalDb();
  return {
    ...DEFAULT_BRAND_SETTINGS,
    ...(db.brand ?? {}),
  };
}

export async function updateBrandSettings(
  patch: Partial<BrandSettings>
): Promise<BrandSettings> {
  const current = await getBrandSettings();
  const nextHeight =
    typeof patch.logoHeight === "number"
      ? Math.max(28, Math.min(56, Math.round(patch.logoHeight)))
      : current.logoHeight;

  const merged: BrandSettings = {
    logoUrl:
      patch.logoUrl === undefined
        ? current.logoUrl
        : patch.logoUrl
          ? patch.logoUrl.trim()
          : null,
    logoAlt:
      typeof patch.logoAlt === "string" && patch.logoAlt.trim()
        ? patch.logoAlt.trim()
        : current.logoAlt,
    logoHeight: nextHeight,
    showWordmarkWithLogo:
      typeof patch.showWordmarkWithLogo === "boolean"
        ? patch.showWordmarkWithLogo
        : current.showWordmarkWithLogo,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: "brand", value: merged }, { onConflict: "key" });
    if (error) {
      throw new Error(`Supabase updateBrandSettings failed: ${error.message}`);
    }
    return merged;
  }

  const db = await readLocalDb();
  db.brand = merged;
  await writeLocalDb(db);
  return merged;
}
