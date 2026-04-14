import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const allPets = await db.select().from(pets).orderBy(pets.createdAt);
  return NextResponse.json(allPets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const id = generateId();
  const newPet = await db
    .insert(pets)
    .values({
      id, name: body.name, type: body.type,
      breed: body.breed || null, birthDate: body.birthDate || null,
      weight: body.weight ? parseFloat(body.weight) : null,
      color: body.color || null, microchip: body.microchip || null,
      notes: body.notes || null,
    })
    .returning();
  return NextResponse.json(newPet[0], { status: 201 });
}
export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const updated = await db.update(pets).set({
    name: body.name, type: body.type, breed: body.breed || null,
    birthDate: body.birthDate || null,
    weight: body.weight ? parseFloat(body.weight) : null,
    color: body.color || null, microchip: body.microchip || null,
    notes: body.notes || null,
  }).where(eq(pets.id, body.id)).returning();
  return NextResponse.json(updated[0]);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(feedingLogs).where(eq(feedingLogs.petId, id));
  await db.delete(medications).where(eq(medications.petId, id));
  await db.delete(vetVisits).where(eq(vetVisits.petId, id));
  await db.delete(weightHistory).where(eq(weightHistory.petId, id));
  await db.delete(careRoutines).where(eq(careRoutines.petId, id));
  await db.delete(pets).where(eq(pets.id, id));
  return NextResponse.json({ success: true });
}