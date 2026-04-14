import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { householdMembers } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const members = await db.select().from(householdMembers).orderBy(householdMembers.createdAt);
  return NextResponse.json(members);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name?.trim()) return NextResponse.json({ error: "name required" }, { status: 400 });
  const id = generateId();
  const member = await db.insert(householdMembers).values({
    id, name: body.name.trim(), avatar: body.avatar || "👤",
    photoUrl: body.photoUrl || null,
  }).returning();
  return NextResponse.json(member[0], { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const updates: Record<string, any> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.avatar !== undefined) updates.avatar = body.avatar;
  if (body.photoUrl !== undefined) updates.photoUrl = body.photoUrl;
  const updated = await db.update(householdMembers).set(updates)
    .where(eq(householdMembers.id, body.id)).returning();
  return NextResponse.json(updated[0]);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(householdMembers).where(eq(householdMembers.id, id));
  return NextResponse.json({ success: true });
}
