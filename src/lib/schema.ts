import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ─── App Settings ────────────────────────────────────────────────
export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// ─── Household Members ───────────────────────────────────────────
export const householdMembers = sqliteTable("household_members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  avatar: text("avatar").notNull().default("👤"),
  photoUrl: text("photo_url"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Pets ────────────────────────────────────────────────────────
export const pets = sqliteTable("pets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type", { enum: ["dog", "cat"] }).notNull(),
  breed: text("breed"),
  birthDate: text("birth_date"),
  weight: real("weight"),
  color: text("color"),
  microchip: text("microchip"),
  notes: text("notes"),
  // ─── Photos ───────────────────────────────────────────────
  avatarUrl: text("avatar_url"),
  coverUrl: text("cover_url"),
  // ─── Gender & basics ──────────────────────────────────────
  gender: text("gender"),
  spayedNeutered: integer("spayed_neutered", { mode: "boolean" }),
  adoptionDate: text("adoption_date"),
  // ─── Diet & feeding ───────────────────────────────────────
  foodBrand: text("food_brand"),
  foodType: text("food_type"),
  portionSize: text("portion_size"),
  feedingTimesPerDay: integer("feeding_times_per_day"),
  dietaryRestrictions: text("dietary_restrictions"),
  allergies: text("allergies"),
  // ─── Medical profile ───────────────────────────────────────
  medicalConditions: text("medical_conditions"),
  vaccinationStatus: text("vaccination_status"),
  insuranceProvider: text("insurance_provider"),
  emergencyVetContact: text("emergency_vet_contact"),
  // ─── Personality & behavior ───────────────────────────────
  temperament: text("temperament"),
  likes: text("likes"),
  dislikes: text("dislikes"),
  trainingStatus: text("training_status"),
  // ─── Walking schedule (dogs) ──────────────────────────────
  walkSchedule: text("walk_schedule"),
  walkDuration: text("walk_duration"),
  walkNotes: text("walk_notes"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Pet Photos (gallery) ────────────────────────────────────────
export const petPhotos = sqliteTable("pet_photos", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  caption: text("caption"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Feeding Logs ────────────────────────────────────────────────
export const feedingLogs = sqliteTable("feeding_logs", {
  id: text("id").primaryKey(),
  petId: text("pet_id").notNull().references(() => pets.id, { onDelete: "cascade" }),
  food: text("food").notNull(),
  amount: text("amount"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  notes: text("notes"),
  loggedBy: text("logged_by"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Medications ─────────────────────────────────────────────────
export const medications = sqliteTable("medications", {
  id: text("id").primaryKey(),
  petId: text("pet_id").notNull().references(() => pets.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency").notNull().default("daily"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  notes: text("notes"),
  loggedBy: text("logged_by"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Vet Visits ──────────────────────────────────────────────────
export const vetVisits = sqliteTable("vet_visits", {
  id: text("id").primaryKey(),
  petId: text("pet_id").notNull().references(() => pets.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  vet: text("vet"),
  reason: text("reason").notNull(),
  diagnosis: text("diagnosis"),
  treatment: text("treatment"),
  nextVisit: text("next_visit"),
  cost: text("cost"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Weight History ──────────────────────────────────────────────
export const weightHistory = sqliteTable("weight_history", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  weight: real("weight").notNull(),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Daily Care Routines ─────────────────────────────────────────
export const careRoutines = sqliteTable("care_routines", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  typeId: text("type_id").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  loggedBy: text("logged_by"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});
