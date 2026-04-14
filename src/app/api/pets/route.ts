import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines, petPhotos } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Helper to extract all pet fields from request body
function petFields(body: any) {
  return {
    name: body.name,
    type: body.type,
    breed: body.breed || null,
    birthDate: body.birthDate || null,
    weight: body.weight ? parseFloat(body.weight) : null,
    color: body.color || null,
    microchip: body.microchip || null,
    notes: body.notes || null,
    gender: body.gender || null,
    spayedNeutered: body.spayedNeutered ?? null,
    adoptionDate: body.adoptionDate || null,
    foodBrand: body.foodBrand || null,
    foodType: body.foodType || null,
    portionSize: body.portionSize || null,    feedingTimesPerDay: body.feedingTimesPerDay ? parseInt(body.feedingTimesPerDay) : null,
    dietaryRestrictions: body.dietaryRestrictions || null,
    allergies: body.allergies || null,
    medicalConditions: body.medicalConditions || null,
    vaccinationStatus: body.vaccinationStatus || null,
    insuranceProvider: body.insuranceProvider || null,
    emergencyVetContact: body.emergencyVetContact || null,
    temperament: body.temperament || null,
    likes: body.likes || null,
    dislikes: body.dislikes || null,
    trainingStatus: body.trainingStatus || null,
    walkSchedule: body.walkSchedule || null,
    walkDuration: body.walkDuration || null,
    walkNotes: body.walkNotes || null,
    avatarUrl: body.avatarUrl || null,
    coverUrl: body.coverUrl || null,
  };
}

export async function GET() {
  const allPets = await db.select().from(pets).orderBy(pets.createdAt);
  return NextResponse.json(allPets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const id = generateId();
  const newPet = await db
    .insert(pets)
    .values({ id, ...petFields(body) })
    .returning();
  return NextResponse.json(newPet[0], { status: 201 });
}
export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  // Only update fields present in the request body (avoid nulling out unrelated fields)
  const allFields = petFields(body);
  const updates: Record<string, any> = {};
  for (const [key, val] of Object.entries(allFields)) {
    if (key in body) updates[key] = val;
  }
  const updated = await db
    .update(pets)
    .set(updates)
    .where(eq(pets.id, body.id))
    .returning();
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
  await db.delete(petPhotos).where(eq(petPhotos.petId, id));
  await db.delete(pets).where(eq(pets.id, id));
  return NextResponse.json({ success: true });
}