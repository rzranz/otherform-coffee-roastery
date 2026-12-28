import { NextResponse } from "next/server";
import {
  createWhatsAppOrder,
  listBeans,
  type PosOrderItem,
} from "@/lib/store";
import type { GrindOption, WeightOption } from "@/data/beans";

interface IncomingOrderItem {
  beanId: string;
  weight: WeightOption;
  grind: GrindOption;
  quantity: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      notes?: string;
      items?: IncomingOrderItem[];
    };

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty." },
        { status: 400 }
      );
    }

    const catalogue = await listBeans(false);
    const beanMap = new Map(catalogue.map((b) => [b.id, b]));

    const verifiedItems: PosOrderItem[] = [];
    for (const raw of body.items) {
      const bean = beanMap.get(raw.beanId);
      if (!bean) continue;
      const qty = Math.max(1, Math.min(99, Math.floor(Number(raw.quantity) || 1)));
      const weight: WeightOption =
        raw.weight === 100 || raw.weight === 200 || raw.weight === 500
          ? raw.weight
          : bean.availableWeights[0];
      const unitPrice = bean.prices[weight] ?? bean.prices[bean.availableWeights[0]];

      verifiedItems.push({
        beanId: bean.id,
        beanName: bean.name,
        tier: bean.tier,
        weight,
        grind: raw.grind || "Whole Bean",
        quantity: qty,
        unitPrice,
        lineTotal: unitPrice * qty,
      });
    }

    if (verifiedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid catalogue items found." },
        { status: 400 }
      );
    }

    const order = await createWhatsAppOrder({
      customerName: body.customerName || "WhatsApp Customer",
      notes: body.notes || "",
      items: verifiedItems,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to record WhatsApp order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
