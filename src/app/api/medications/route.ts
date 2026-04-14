import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { medications } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const query = petId
    ? db.select().from(medications).where(eq(medications.petId, petId)).orderBy(desc(medications.startDate))
    : db.select().from(medications).orderBy(desc(medications.startDate));
  return NextResponse.json(await query);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const med = await db.insert(medications).values({
    id: generateId(), petId: body.petId, name: body.name,
    dosage: body.dosage || null, frequency: body.frequency || "daily",
    startDate: body.startDate, endDate: body.endDate || null,
    active: true, notes: body.notes || null, loggedBy: body.loggedBy || null,
  }).returning();
  return NextResponse.json(med[0], { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const updated = await db.update(medications).set({ active: body.active }).where(eq(medications.id, body.id)).returning();
  return NextResponse.json(updated[0]);
}
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(medications).where(eq(medications.id, id));
  return NextResponse.json({ success: true });
}