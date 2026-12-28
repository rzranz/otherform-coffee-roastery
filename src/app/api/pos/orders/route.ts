import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createPosOrder,
  getStorageMode,
  listPosOrders,
  type PaymentMethod,
  type PosOrderItem,
} from "@/lib/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await listPosOrders(50);
    return NextResponse.json({
      orders,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load orders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      customerName?: string;
      paymentMethod?: PaymentMethod;
      discount?: number;
      amountPaid?: number;
      notes?: string;
      items?: PosOrderItem[];
    };

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Order must include at least one bean item." },
        { status: 400 }
      );
    }

    const order = await createPosOrder({
      customerName: body.customerName || "Walk-in Guest",
      paymentMethod: body.paymentMethod || "Cash",
      discount: Number(body.discount) || 0,
      amountPaid: Number(body.amountPaid) || 0,
      notes: body.notes || "",
      items: body.items,
      createdBy: session.username,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
