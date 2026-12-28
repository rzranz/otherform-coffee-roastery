import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteBean, updateBean } from "@/lib/store";
import type { CoffeeBean } from "@/data/beans";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const patch = (await request.json()) as Partial<CoffeeBean>;
    const updated = await updateBean(id, patch);
    return NextResponse.json({ bean: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update bean";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteBean(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete bean";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
