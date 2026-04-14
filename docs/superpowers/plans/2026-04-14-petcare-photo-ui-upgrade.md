# PetCare Photo & UI Upgrade — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add photo support (avatar, cover, gallery) and redesign the UI with a vibrant gradient aesthetic while preserving all existing functionality.

**Architecture:** Single-page Next.js 14 app with Turso/Drizzle backend. Photos stored as base64 data URLs in Turso text columns, resized client-side via canvas. No new dependencies — everything uses existing React, Next.js, Tailwind, and Drizzle stack.

**Tech Stack:** Next.js 14 App Router, Turso (libSQL), Drizzle ORM, Tailwind CSS, lucide-react

**Testing strategy:** No test framework is configured. Verify each task by running `npm run build` (TypeScript + Next.js compilation check). Final verification: build + deploy.

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `src/lib/schema.ts` | Already done | Pet + photo tables |
| `src/lib/utils.ts` | Modify | Add `resizeImage()` utility |
| `src/lib/api.ts` | Modify | Add `petPhotos` client API namespace |
| `src/app/api/pets/route.ts` | Modify | Add avatarUrl/coverUrl to petFields, petPhotos cascade delete |
| `src/app/api/pet-photos/route.ts` | Create | Pet photos CRUD API route |
| `src/app/layout.tsx` | Modify | Import Inter font from Google Fonts |
| `src/app/globals.css` | Modify | Set Inter as default font |
| `src/components/ui.tsx` | Modify | Redesign components with vibrant gradient aesthetic |
| `src/app/page.tsx` | Modify | Full UI redesign: cover+avatar hero, Photos tab, upload component, restyle everything |

---

### Task 1: Push Schema to Turso

**Files:**
- Existing: `src/lib/schema.ts` (already has avatarUrl, coverUrl, petPhotos — no changes needed)

- [ ] **Step 1: Push schema to Turso**

Run:
```bash
npx drizzle-kit push --config=drizzle.config.ts
```

Expected: Schema synced. Tables `pets` (with `avatar_url`, `cover_url` columns) and `pet_photos` created/updated.

- [ ] **Step 2: Commit (no file changes, just verify)**

Schema was already committed. Move on.

---

### Task 2: Add resizeImage Utility

**Files:**
- Modify: `src/lib/utils.ts`

- [ ] **Step 1: Add resizeImage function to utils.ts**

Add after the existing `todayStr` function:

```typescript
export function resizeImage(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/lib/utils.ts
git commit -m "feat: add client-side image resize utility"
```

---

### Task 3: Update Pets API Route

**Files:**
- Modify: `src/app/api/pets/route.ts`

- [ ] **Step 1: Add avatarUrl and coverUrl to petFields helper**

In `src/app/api/pets/route.ts`, add these two lines inside the `petFields` function return object, after the `walkNotes` line:

```typescript
    avatarUrl: body.avatarUrl || null,
    coverUrl: body.coverUrl || null,
```

- [ ] **Step 2: Add petPhotos import and cascade delete**

Add `petPhotos` to the import from schema:

```typescript
import { pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines, petPhotos } from "@/lib/schema";
```

In the DELETE handler, add this line before `await db.delete(pets)`:

```typescript
  await db.delete(petPhotos).where(eq(petPhotos.petId, id));
```

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/pets/route.ts
git commit -m "feat: add avatar/cover fields to pets API, cascade delete photos"
```

---

### Task 4: Create Pet Photos API Route

**Files:**
- Create: `src/app/api/pet-photos/route.ts`

- [ ] **Step 1: Create the pet-photos API route**

Create `src/app/api/pet-photos/route.ts`:

```typescript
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
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/pet-photos/route.ts
git commit -m "feat: add pet photos CRUD API route"
```

---

### Task 5: Update Client API

**Files:**
- Modify: `src/lib/api.ts`

- [ ] **Step 1: Add petPhotos namespace to api object**

Add this after the `careRoutines` block in `src/lib/api.ts`, inside the `api` object:

```typescript
  petPhotos: {
    list: (petId: string) => request<any[]>(`/pet-photos?petId=${petId}`),
    create: (data: any) => request<any>("/pet-photos", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/pet-photos?id=${id}`, { method: "DELETE" }),
  },
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/lib/api.ts
git commit -m "feat: add petPhotos client API namespace"
```

---

### Task 6: Update Layout and Global CSS (Inter Font)

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add Inter font import to layout.tsx**

Replace the entire `layout.tsx` content with:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PetCare",
  description: "Track daily care, health, and well-being for your pets",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Update globals.css font-family**

Replace the `body` rule in `globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css
git commit -m "feat: add Inter font from Google Fonts"
```

---

### Task 7: Redesign UI Components

**Files:**
- Modify: `src/components/ui.tsx`

- [ ] **Step 1: Rewrite ui.tsx with vibrant gradient aesthetic**

Replace the entire content of `src/components/ui.tsx` with:

```tsx
"use client";

import { X } from "lucide-react";

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight ${className}`}>
      {children}
    </span>
  );
}

export function Card({
  children, className = "", onClick,
}: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick}
      className={`bg-white rounded-2xl shadow-md shadow-indigo-100/50 border border-indigo-50 ${
        onClick ? "cursor-pointer hover:shadow-lg hover:shadow-indigo-200/50 hover:-translate-y-0.5 transition-all duration-200" : ""
      } ${className}`}
    >{children}</div>
  );
}

export function Button({
  children, onClick, variant = "primary", size = "md",
  className = "", disabled = false, type = "button",
}: {
  children: React.ReactNode; onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost" | "success";
  size?: "sm" | "md" | "lg"; className?: string; disabled?: boolean; type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 focus:ring-indigo-500 shadow-md shadow-indigo-200/50",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-400",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 focus:ring-red-400",
    ghost: "text-gray-500 hover:bg-gray-100 focus:ring-gray-400",
    success: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 focus:ring-emerald-500 shadow-md shadow-emerald-200/50",
  };
  const sizes = { sm: "px-3 py-1.5 text-sm gap-1.5", md: "px-4 py-2.5 text-sm gap-2", lg: "px-6 py-3 text-base gap-2" };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >{children}</button>
  );
}

export function Input({ label, ...props }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>}
      <input className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition bg-gray-50/50 focus:bg-white" {...props} />
    </div>
  );
}

export function Select({ label, options, ...props }: {
  label?: string; options: (string | { value: string; label: string })[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>}
      <select className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 focus:bg-white transition" {...props}>
        {options.map((o) => (
          <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>
            {typeof o === "string" ? o : o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon: string; title: string; description: string; action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-16 px-6">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-bold text-gray-800 mb-1.5">{title}</h3>
      <p className="text-sm text-gray-500 mb-5">{description}</p>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl p-6 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui.tsx
git commit -m "feat: redesign UI components with vibrant gradient aesthetic"
```

---

### Task 8: Redesign page.tsx — Types, Data Loading, and Photo Upload Infrastructure

This is the largest task. It rewrites `src/app/page.tsx` entirely. Because this file is ~870 lines and every component needs restyling + new photo features, it's cleanest to do a full rewrite that preserves all existing logic while adding photo support and the new visual design.

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Rewrite page.tsx completely**

Replace the entire content of `src/app/page.tsx`. The new file must include:

**Imports** — add `Camera, Image as ImageIcon, Upload, X as XIcon` from lucide-react. Add `resizeImage` from utils. Add `petPhotos` usage from api.

**Pet type** — add `avatarUrl?: string; coverUrl?: string;` fields.

**AppData type** — add `petPhotos: any[];` field.

**useAppData hook** — add `api.petPhotos` is NOT loaded globally (photos are per-pet, loaded on demand in the gallery). Keep the hook loading the same 6 endpoints. Pet photos are fetched inside the PhotoGallery component.

**PhotoUpload component** — new reusable component:
```tsx
function PhotoUpload({
  onUpload, maxDim, label,
}: {
  onUpload: (dataUrl: string) => void; maxDim: number; label: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const resized = await resizeImage(file, maxDim);
    setPreview(resized);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const confirm = () => {
    if (preview) { onUpload(preview); setPreview(null); }
  };

  if (preview) {
    return (
      <div className="space-y-3">
        <div className="relative rounded-2xl overflow-hidden">
          <img src={preview} alt="Preview" className="w-full max-h-64 object-cover" />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setPreview(null)} className="flex-1">Cancel</Button>
          <Button onClick={confirm} className="flex-1"><Upload size={16} /> Upload</Button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
        dragging ? "border-indigo-400 bg-indigo-50" : "border-indigo-200 hover:border-indigo-300 bg-indigo-50/30"
      }`}
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} />
      <Camera size={28} className="mx-auto text-indigo-400 mb-2" />
      <div className="text-sm font-semibold text-indigo-600">{label}</div>
      <div className="text-xs text-gray-400 mt-1">or drag & drop</div>
    </div>
  );
}
```

**PhotoGallery component** — new component for the Photos tab:
```tsx
function PhotoGallery({ pet, reload }: { pet: Pet; reload: () => void }) {
  const [photos, setPhotos] = useState<any[]>([]);
  const [viewing, setViewing] = useState<any>(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadPhotos = useCallback(async () => {
    const p = await api.petPhotos.list(pet.id);
    setPhotos(p);
  }, [pet.id]);

  useEffect(() => { loadPhotos(); }, [loadPhotos]);

  const uploadPhoto = async (dataUrl: string) => {
    setUploading(true);
    await api.petPhotos.create({ petId: pet.id, url: dataUrl, caption: caption || null });
    setCaption("");
    setUploading(false);
    loadPhotos();
  };

  const deletePhoto = async (id: string) => {
    await api.petPhotos.delete(id);
    setViewing(null);
    loadPhotos();
  };

  return (
    <div>
      <div className="mb-4">
        <Input label="Caption (optional)" placeholder="What's in this photo?" value={caption}
          onChange={(e) => setCaption(e.target.value)} />
      </div>
      <div className="mb-6">
        <PhotoUpload onUpload={uploadPhoto} maxDim={800} label="Tap to add photos" />
        {uploading && <p className="text-xs text-indigo-500 text-center mt-2">Uploading...</p>}
      </div>
      {photos.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No photos yet</p>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {photos.map((p) => (
            <button key={p.id} onClick={() => setViewing(p)}
              className="aspect-square rounded-xl overflow-hidden hover:opacity-90 transition">
              <img src={p.url} alt={p.caption || ""} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Photo">
        {viewing && (
          <div className="space-y-3">
            <img src={viewing.url} alt={viewing.caption || ""} className="w-full rounded-xl" />
            {viewing.caption && <p className="text-sm text-gray-600">{viewing.caption}</p>}
            <Button variant="danger" onClick={() => deletePhoto(viewing.id)} className="w-full">
              <Trash2 size={16} /> Delete Photo
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
```

**InlineField** — keep exact same logic, restyle:
- Editing background: `bg-indigo-50/50` → `bg-gradient-to-r from-indigo-50/50 to-purple-50/50`
- Save button: gradient `bg-gradient-to-r from-indigo-600 to-purple-600`

**ProfileSection** — keep exact same logic and all fields. Restyle section headers to use gradient text or bolder typography. Section card background stays `bg-white rounded-xl p-3`.

**AddPetForm** — keep exact same logic. Restyle the dog/cat toggle buttons: selected state uses gradient border `border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50`.

**DailyCareTracker** — keep exact same logic. Progress bar gradient stays. Task buttons: done state uses `border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50`.

**FeedingSection, MedicationSection, VetSection, WeightSection** — keep exact same logic and structure. Restyle list items: bg-gray-50 → subtle gradient backgrounds. Weight chart bars: `bg-gradient-to-r from-indigo-500 to-purple-500`.

**PetDetail** — major restyle:
```tsx
function PetDetail({ pet, data, reload, onBack, onEdit }: {
  pet: Pet; data: AppData; reload: () => void; onBack: () => void; onEdit: () => void;
}) {
  const [tab, setTab] = useState("care");
  const today = todayStr();
  const age = calcAge(pet.birthDate);

  const feedingLogs = data.feedingLogs.filter((l) => l.petId === pet.id);
  const meds = data.medications.filter((m) => m.petId === pet.id);
  const visits = data.vetVisits.filter((v) => v.petId === pet.id);
  const weights = data.weightHistory.filter((w) => w.petId === pet.id);
  const todayCare = data.careRoutines.filter((r) => r.petId === pet.id && r.date === today);

  const handleAvatarUpload = async (dataUrl: string) => {
    await api.pets.update({ id: pet.id, avatarUrl: dataUrl });
    reload();
  };
  const handleCoverUpload = async (dataUrl: string) => {
    await api.pets.update({ id: pet.id, coverUrl: dataUrl });
    reload();
  };

  const tabs = [
    { id: "care", label: "Daily Care", icon: <Activity size={14} /> },
    { id: "profile", label: "Profile", icon: <User size={14} /> },
    { id: "photos", label: "Photos", icon: <ImageIcon size={14} /> },
    { id: "feeding", label: "Feeding", icon: <Utensils size={14} /> },
    { id: "meds", label: "Meds", icon: <Pill size={14} /> },
    { id: "vet", label: "Vet", icon: <Stethoscope size={14} /> },
    { id: "weight", label: "Weight", icon: <Weight size={14} /> },
  ];

  return (
    <div className="-mx-5 -mt-6">
      {/* Cover Banner */}
      <div className="relative h-40">
        {pet.coverUrl ? (
          <img src={pet.coverUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500" />
        )}
        {/* Cover upload button */}
        <label className="absolute bottom-2 right-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer hover:bg-white/30 transition flex items-center gap-1.5">
          <Camera size={14} /> Change Cover
          <input type="file" accept="image/*" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) { const url = await resizeImage(f, 1200); handleCoverUpload(url); }
              e.target.value = "";
            }} />
        </label>
        {/* Back button */}
        <button onClick={onBack} className="absolute top-3 left-3 bg-white/20 backdrop-blur-sm p-2 rounded-xl text-white hover:bg-white/30 transition">
          <ArrowLeft size={18} />
        </button>
        {/* Avatar */}
        <div className="absolute -bottom-9 left-5">
          <div className="relative">
            <div className="w-[72px] h-[72px] rounded-full border-4 border-white shadow-lg overflow-hidden">
              {pet.avatarUrl ? (
                <img src={pet.avatarUrl} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-3xl">
                  {petAvatars[pet.type]}
                </div>
              )}
            </div>
            <label className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center cursor-pointer shadow-md hover:scale-110 transition">
              <Camera size={11} className="text-white" />
              <input type="file" accept="image/*" className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) { const url = await resizeImage(f, 400); handleAvatarUpload(url); }
                  e.target.value = "";
                }} />
            </label>
          </div>
        </div>
      </div>

      {/* Pet info */}
      <div className="px-5 pt-12 pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">{pet.name}</h2>
          <button onClick={onEdit} className="p-1 rounded-lg hover:bg-gray-100 transition"><Edit3 size={14} className="text-gray-400" /></button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          <Badge className="bg-indigo-100 text-indigo-700">{pet.type === "dog" ? "Dog" : "Cat"}</Badge>
          {pet.breed && <Badge className="bg-gray-100 text-gray-600">{pet.breed}</Badge>}
          {age && <Badge className="bg-amber-50 text-amber-700">{age}</Badge>}
          {pet.weight && <Badge className="bg-emerald-50 text-emerald-700">{pet.weight} lbs</Badge>}
          {pet.gender && <Badge className="bg-purple-50 text-purple-700">{pet.gender}</Badge>}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-5 mb-4 overflow-x-auto pb-1 mt-2">
        {tabs.map((t) => (
          <button
            key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              tab === t.id
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-200/50"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="px-5 pb-24">
        <Card className="p-5">
          {tab === "care" && <DailyCareTracker pet={pet} careRoutinesToday={todayCare} reload={reload} />}
          {tab === "profile" && <ProfileSection pet={pet} reload={reload} />}
          {tab === "photos" && <PhotoGallery pet={pet} reload={reload} />}
          {tab === "feeding" && <FeedingSection pet={pet} logs={feedingLogs} reload={reload} />}
          {tab === "meds" && <MedicationSection pet={pet} meds={meds} reload={reload} />}
          {tab === "vet" && <VetSection pet={pet} visits={visits} reload={reload} />}
          {tab === "weight" && <WeightSection pet={pet} history={weights} reload={reload} />}
        </Card>
      </div>
    </div>
  );
}
```

**Pet List Cards** — show circular avatar with photo or gradient placeholder:
```tsx
<div className="flex items-center gap-4">
  <div className="w-14 h-14 rounded-full overflow-hidden shadow-md shadow-indigo-100/50 flex-shrink-0">
    {pet.avatarUrl ? (
      <img src={pet.avatarUrl} alt={pet.name} className="w-full h-full object-cover" />
    ) : (
      <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-2xl">
        {petAvatars[pet.type]}
      </div>
    )}
  </div>
  {/* ...rest of card content */}
</div>
```

**Dashboard** — restyle summary cards:
```tsx
<div className="grid grid-cols-3 gap-3">
  <Card className="p-4 text-center bg-gradient-to-br from-indigo-500 to-purple-600">
    <div className="text-2xl font-extrabold text-white">{data.pets.length}</div>
    <div className="text-xs text-indigo-100 mt-1 font-medium">Pets</div>
  </Card>
  <Card className="p-4 text-center bg-gradient-to-br from-emerald-500 to-teal-600">
    <div className="text-2xl font-extrabold text-white">{activeMeds.length}</div>
    <div className="text-xs text-emerald-100 mt-1 font-medium">Active Meds</div>
  </Card>
  <Card className="p-4 text-center bg-gradient-to-br from-amber-500 to-orange-600">
    <div className="text-2xl font-extrabold text-white">{upcomingVets.length}</div>
    <div className="text-xs text-amber-100 mt-1 font-medium">Upcoming Visits</div>
  </Card>
</div>
```

**Today's Progress** in dashboard — avatar shows photo when available (same pattern as pet list cards).

**Top Bar** — keep same structure, bolder logo gradient.

**Bottom Nav** — keep same structure, active state uses gradient text via `bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent`.

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds with no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: full UI redesign with photos, cover/avatar hero, gallery tab"
```

---

### Task 9: Build Verification and Deploy

- [ ] **Step 1: Full build check**

Run: `npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 2: Deploy to Vercel**

Run: `vercel --prod`
Expected: Deployment succeeds. URL returned.

- [ ] **Step 3: Commit any remaining changes**

```bash
git add -A
git commit -m "chore: build verification and deploy"
```
