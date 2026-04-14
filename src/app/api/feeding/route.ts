import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { feedingLogs } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const query = petId
    ? db.select().from(feedingLogs).where(eq(feedingLogs.petId, petId)).orderBy(desc(feedingLogs.date), desc(feedingLogs.time))
    : db.select().from(feedingLogs).orderBy(desc(feedingLogs.date), desc(feedingLogs.time));
  const logs = await query;
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const id = generateId();
  const log = await db.insert(feedingLogs).values({
    id, petId: body.petId, food: body.food,
    amount: body.amount || null, date: body.date,
    time: body.time, notes: body.notes || null, loggedBy: body.loggedBy || null,
  }).returning();
  return NextResponse.json(log[0], { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(feedingLogs).where(eq(feedingLogs.id, id));
  return NextResponse.json({ success: true });
}