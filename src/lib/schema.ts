import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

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
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Feeding Logs ────────────────────────────────────────────────
export const feedingLogs = sqliteTable("feeding_logs", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  food: text("food").notNull(),
  amount: text("amount"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});
// ─── Medications ─────────────────────────────────────────────────
export const medications = sqliteTable("medications", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency").notNull().default("daily"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

// ─── Vet Visits ──────────────────────────────────────────────────
export const vetVisits = sqliteTable("vet_visits", {
  id: text("id").primaryKey(),
  petId: text("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  vet: text("vet"),
  reason: text("reason").notNull(),
  diagnosis: text("diagnosis"),
  treatment: text("treatment"),
  nextVisit: text("next_visit"),
  cost: real("cost"),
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
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});