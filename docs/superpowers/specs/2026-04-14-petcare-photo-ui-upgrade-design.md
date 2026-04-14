# PetCare Photo & UI Upgrade — Design Spec

## Overview

Add photo support (avatar, cover, gallery) and redesign the UI with a vibrant gradient aesthetic. Store images as base64 data URLs in Turso. Keep all existing functionality intact.

## Schema

Already defined in `schema.ts` — just needs `drizzle-kit push`:

- `pets` table: `avatar_url` text, `cover_url` text columns
- `pet_photos` table: `id` PK, `pet_id` FK (cascade delete), `url` text, `caption` text, `created_at`

## Photo Storage

Client-side resize using canvas before upload. Stored as base64 data URLs in Turso text columns.

- Avatar: 400px max dimension
- Cover: 1200px max dimension
- Gallery: 800px max dimension

## API Changes

### `/api/pets` (existing — update)
- `petFields()` helper: add `avatarUrl`, `coverUrl` extraction from request body
- PUT handler already works generically, just needs the fields added

### `/api/pet-photos` (new)
- GET: list photos by `petId` query param, ordered by `createdAt` desc
- POST: create photo with `petId`, `url` (base64), `caption`
- DELETE: remove photo by `id` query param

### `/api/pets` DELETE cascade
- Add `petPhotos` deletion to the cascade delete in the pets DELETE handler

## Client API (`api.ts`)

Add `petPhotos` namespace:
- `list(petId)` — GET with petId filter
- `create(data)` — POST
- `delete(id)` — DELETE

## UI Design Direction

**Vibrant Gradient** — bold purple-indigo gradients, high contrast, confident typography.

### Layout (`layout.tsx`)
- Import Inter font from Google Fonts via `<link>` in `<head>`

### Global CSS (`globals.css`)
- Set `font-family: 'Inter', sans-serif`

### Components (`ui.tsx`)
- Refined shadows, tighter border radius consistency
- Gradient primary buttons
- Modal polish

### Pet Type (`page.tsx`)
- Add `avatarUrl?`, `coverUrl?` to Pet type

### Pet Detail Page
- **Cover banner**: full-width gradient (or cover photo when set), 160px tall
- **Avatar**: 72px circle overlapping cover bottom-left, shows photo or gradient+emoji
- **Change cover/avatar**: tap buttons overlay on cover and avatar
- **Tabs**: add "Photos" tab between Profile and Feeding

### Pet List Cards
- Circular avatar showing photo when available, gradient+emoji placeholder otherwise
- Vibrant gradient accents on card borders/shadows

### Photo Gallery Tab (new)
- Upload zone: dashed border, tap-to-select + drag-and-drop
- Preview before upload with caption input
- 3-column grid of photos
- Tap photo to view full size in modal
- Delete option on each photo

### Photo Upload Component (new)
- `<input type="file" accept="image/*">` hidden, triggered by zone click
- Drag-and-drop event handlers on the zone
- Client-side resize via canvas (`resizeImage` utility)
- Preview state before confirming upload
- Used for avatar, cover, and gallery uploads

### Dashboard
- Restyle summary cards with gradient backgrounds
- Keep Today's Progress, Upcoming Vet Visits, Active Medications sections

### All Existing Sections
- Daily Care, Feeding, Meds, Vet, Weight, Profile — restyle only, no functional changes

## Image Resize Utility

Add `resizeImage(file: File, maxDim: number): Promise<string>` to `utils.ts`:
1. Read file as data URL
2. Create Image element, wait for load
3. Calculate scaled dimensions preserving aspect ratio
4. Draw to canvas at target size
5. Return `canvas.toDataURL('image/jpeg', 0.85)`
