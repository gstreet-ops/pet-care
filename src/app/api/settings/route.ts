import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appSettings } from "@/lib/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(appSettings);
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.key || body.value === undefined) {
    return NextResponse.json({ error: "key and value required" }, { status: 400 });
  }
  const existing = await db.select().from(appSettings).where(eq(appSettings.key, body.key));
  if (existing.length > 0) {
    await db.update(appSettings).set({ value: body.value }).where(eq(appSettings.key, body.key));
  } else {
    await db.insert(appSettings).values({ key: body.key, value: body.value });
  }
  return NextResponse.json({ success: true });
}
