import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getStorageMode } from "@/lib/store";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.username ?? null,
    storageMode: getStorageMode(),
  });
}
