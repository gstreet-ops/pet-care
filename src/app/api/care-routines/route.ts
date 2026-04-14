import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { careRoutines } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const date = req.nextUrl.searchParams.get("date");
  let query;
  if (petId && date) {
    query = db.select().from(careRoutines)
      .where(and(eq(careRoutines.petId, petId), eq(careRoutines.date, date)));
  } else if (petId) {
    query = db.select().from(careRoutines).where(eq(careRoutines.petId, petId));
  } else {
    query = db.select().from(careRoutines);
  }
  return NextResponse.json(await query);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const routine = await db.insert(careRoutines).values({
    id: generateId(), petId: body.petId,
    typeId: body.typeId, date: body.date, time: body.time, loggedBy: body.loggedBy || null,
  }).returning();
  return NextResponse.json(routine[0], { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(careRoutines).where(eq(careRoutines.id, id));
  return NextResponse.json({ success: true });
}