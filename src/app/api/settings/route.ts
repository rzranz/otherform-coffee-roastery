import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getBrandSettings,
  getStorageMode,
  updateBrandSettings,
  type BrandSettings,
} from "@/lib/store";

const MAX_LOGO_BYTES = 500_000; // 500KB safety cap for resized data URLs

export async function GET() {
  try {
    const settings = await getBrandSettings();
    return NextResponse.json({
      settings,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load brand settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<BrandSettings>;
    if (typeof body.logoUrl === "string" && body.logoUrl.length > MAX_LOGO_BYTES) {
      return NextResponse.json(
        { error: "Logo file is too large after resizing. Please use a simpler image." },
        { status: 400 }
      );
    }

    const updated = await updateBrandSettings(body);
    return NextResponse.json({ settings: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save brand settings";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
