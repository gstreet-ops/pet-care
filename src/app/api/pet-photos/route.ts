import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { petPhotos } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const petId = new URL(req.url).searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });
  const photos = await db
    .select()
    .from(petPhotos)
    .where(eq(petPhotos.petId, petId))
    .orderBy(desc(petPhotos.createdAt));
  return NextResponse.json(photos);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.petId || !body.url) {
    return NextResponse.json({ error: "petId and url required" }, { status: 400 });
  }
  const id = generateId();
  const photo = await db
    .insert(petPhotos)
    .values({ id, petId: body.petId, url: body.url, caption: body.caption || null })
    .returning();
  return NextResponse.json(photo[0], { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(petPhotos).where(eq(petPhotos.id, id));
  return NextResponse.json({ success: true });
}
