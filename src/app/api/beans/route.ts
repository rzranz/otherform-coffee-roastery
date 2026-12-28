import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createBean, getStorageMode, listBeans } from "@/lib/store";
import type { CoffeeBean } from "@/data/beans";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const wantAll = searchParams.get("all") === "1";

    let includeInactive = false;
    if (wantAll) {
      const session = await getAdminSession();
      includeInactive = Boolean(session);
    }

    const beans = await listBeans(includeInactive);
    return NextResponse.json({
      beans,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load beans";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CoffeeBean>;
    if (!body.name || !body.origin || !body.lotCode) {
      return NextResponse.json(
        { error: "Name, origin, and lot code are required." },
        { status: 400 }
      );
    }

    const slugId =
      body.id?.trim() ||
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
        "-" +
        Date.now().toString().slice(-4);

    const bean: CoffeeBean = {
      id: slugId,
      lotCode: body.lotCode.trim(),
      name: body.name.trim(),
      origin: body.origin.trim(),
      region: body.region?.trim() || body.origin.trim(),
      altitude: body.altitude?.trim() || "1,500 masl",
      varietal: body.varietal?.trim() || "Mixed Varietal",
      process: body.process?.trim() || "Washed",
      roastLevel: body.roastLevel || "Medium",
      tier: body.tier === "premium" ? "premium" : "regular",
      series: body.series === "infused" ? "infused" : "single-origin",
      infusionNote: body.infusionNote?.trim() || undefined,
      tastingNotes: Array.isArray(body.tastingNotes) ? body.tastingNotes : [],
      story: body.story?.trim() || "",
      recommendedFor: body.recommendedFor?.trim() || "Pour Over, Espresso",
      image: body.image?.trim() || "/images/roast-craft.jpg",
      prices: body.prices || { 100: 95000, 200: 175000, 500: 410000 },
      availableWeights:
        Array.isArray(body.availableWeights) && body.availableWeights.length > 0
          ? body.availableWeights
          : body.tier === "premium"
            ? [100, 200]
            : [200, 500],
      sensory: body.sensory || { acidity: 3, sweetness: 4, body: 4, aroma: 4 },
      availability: body.availability || "House Staple",
      stockGrams: typeof body.stockGrams === "number" ? body.stockGrams : 5000,
      isActive: body.isActive ?? true,
    };

    const created = await createBean(bean);
    return NextResponse.json({ bean: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create bean";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
