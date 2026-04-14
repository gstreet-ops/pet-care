import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { weightHistory, pets } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const query = petId
    ? db.select().from(weightHistory).where(eq(weightHistory.petId, petId)).orderBy(desc(weightHistory.date))
    : db.select().from(weightHistory).orderBy(desc(weightHistory.date));
  return NextResponse.json(await query);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const weight = parseFloat(body.weight);
  const entry = await db.insert(weightHistory).values({
    id: generateId(), petId: body.petId, date: body.date, weight,
  }).returning();
  await db.update(pets).set({ weight }).where(eq(pets.id, body.petId));
  return NextResponse.json(entry[0], { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(weightHistory).where(eq(weightHistory.id, id));
  return NextResponse.json({ success: true });
}