import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { vetVisits } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const query = petId
    ? db.select().from(vetVisits).where(eq(vetVisits.petId, petId)).orderBy(desc(vetVisits.date))
    : db.select().from(vetVisits).orderBy(desc(vetVisits.date));
  return NextResponse.json(await query);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const visit = await db.insert(vetVisits).values({
    id: generateId(), petId: body.petId, date: body.date,
    vet: body.vet || null, reason: body.reason,
    diagnosis: body.diagnosis || null, treatment: body.treatment || null,
    nextVisit: body.nextVisit || null,
    cost: body.cost ? parseFloat(body.cost) : null,
    notes: body.notes || null,
  }).returning();
  return NextResponse.json(visit[0], { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(vetVisits).where(eq(vetVisits.id, id));
  return NextResponse.json({ success: true });
}