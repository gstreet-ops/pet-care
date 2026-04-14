"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PawPrint, Heart, Pill, Utensils, Stethoscope,
  Plus, Trash2, Save, Activity, Weight,
  CheckCircle2, AlertCircle, ArrowLeft, ChevronRight, Calendar, Edit3,
} from "lucide-react";
import { Badge, Card, Button, Input, Select, EmptyState, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import {
  petAvatars, breedOptions, careTypes,
  formatDate, formatTime, todayStr, calcAge,
} from "@/lib/constants";

// ─── Types ───────────────────────────────────────────────────────
type Pet = {
  id: string; name: string; type: "dog" | "cat"; breed?: string;
  birthDate?: string; weight?: number; color?: string;
  microchip?: string; notes?: string;
};
type AppData = {
  pets: Pet[];
  feedingLogs: any[];
  medications: any[];
  vetVisits: any[];
  weightHistory: any[];
  careRoutines: any[];
};

// ─── Hook: load all data ─────────────────────────────────────────
function useAppData() {
  const [data, setData] = useState<AppData>({
    pets: [], feedingLogs: [], medications: [],
    vetVisits: [], weightHistory: [], careRoutines: [],
  });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const [pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines] =
        await Promise.all([
          api.pets.list(),
          api.feeding.list(),
          api.medications.list(),
          api.vetVisits.list(),
          api.weight.list(),
          api.careRoutines.list(),
        ]);
      setData({ pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines });
    } catch (e) {
      console.error("Failed to load data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, reload };
}

// ─── Add Pet Form ────────────────────────────────────────────────
function AddPetForm({
  onSave, onCancel, editPet,
}: {
  onSave: (form: any) => void; onCancel: () => void; editPet?: any;
}) {
  const [form, setForm] = useState(
    editPet || { name: "", type: "dog", breed: "", birthDate: "", weight: "", color: "", microchip: "", notes: "" }
  );
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        {(["dog", "cat"] as const).map((t) => (
          <button
            key={t}
            onClick={() => set("type", t)}
            className={`flex-1 py-3 rounded-xl text-center text-2xl border-2 transition ${
              form.type === t ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            {petAvatars[t]}
            <span className="text-sm block mt-1 font-medium">{t === "dog" ? "Dog" : "Cat"}</span>
          </button>
        ))}
      </div>
      <Input label="Name" placeholder="e.g., Buddy" value={form.name} onChange={(e) => set("name", e.target.value)} />
      <Select
        label="Breed"
        options={[{ value: "", label: "Select breed..." }, ...breedOptions[form.type].map((b) => ({ value: b, label: b }))]}
        value={form.breed}
        onChange={(e) => set("breed", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Birth Date" type="date" value={form.birthDate} onChange={(e) => set("birthDate", e.target.value)} />
        <Input label="Weight (lbs)" type="number" placeholder="e.g., 25" value={form.weight} onChange={(e) => set("weight", e.target.value)} />
      </div>
      <Input label="Color / Markings" placeholder="e.g., Golden" value={form.color} onChange={(e) => set("color", e.target.value)} />
      <Input label="Microchip #" placeholder="Optional" value={form.microchip} onChange={(e) => set("microchip", e.target.value)} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          rows={2} placeholder="Allergies, preferences, etc."
          value={form.notes} onChange={(e) => set("notes", e.target.value)}
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button onClick={() => form.name.trim() && onSave(form)} className="flex-1" disabled={!form.name.trim()}>
          <Save size={16} /> {editPet ? "Update" : "Add Pet"}
        </Button>
      </div>
    </div>
  );
}

// ─── Daily Care Tracker ──────────────────────────────────────────
function DailyCareTracker({ pet, careRoutinesToday, reload }: { pet: Pet; careRoutinesToday: any[]; reload: () => void }) {
  const today = todayStr();
  const types = careTypes[pet.type] || careTypes.dog;

  const toggle = async (typeId: string) => {
    const existing = careRoutinesToday.find((l) => l.typeId === typeId);
    if (existing) {
      await api.careRoutines.delete(existing.id);
    } else {
      await api.careRoutines.create({
        petId: pet.id, typeId, date: today,
        time: new Date().toTimeString().slice(0, 5),
      });
    }
    reload();
  };

  const completed = careRoutinesToday.length;
  const total = types.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Today&apos;s Care</h3>
        <Badge className={pct === 100 ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}>
          {completed}/{total} done
        </Badge>
      </div>
      <div className="relative h-2 bg-gray-100 rounded-full mb-4 overflow-hidden">
        <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => {
          const done = careRoutinesToday.some((l) => l.typeId === t.id);
          const log = careRoutinesToday.find((l) => l.typeId === t.id);
          return (
            <button
              key={t.id}
              onClick={() => toggle(t.id)}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                done ? "border-emerald-300 bg-emerald-50" : "border-gray-100 hover:border-gray-200 bg-white"
              }`}
            >
              <span className="text-xl">{t.icon}</span>
              <div className="text-left flex-1 min-w-0">
                <div className={`text-sm font-medium ${done ? "text-emerald-700" : "text-gray-700"}`}>{t.label}</div>
                {done && log && <div className="text-xs text-emerald-500">{formatTime(log.time)}</div>}
              </div>
              {done && <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Feeding Section ─────────────────────────────────────────────
function FeedingSection({ pet, logs, reload }: { pet: Pet; logs: any[]; reload: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ food: "", amount: "", time: new Date().toTimeString().slice(0, 5), date: todayStr(), notes: "" });

  const addLog = async () => {
    if (!form.food.trim()) return;
    await api.feeding.create({ ...form, petId: pet.id });
    setForm({ food: "", amount: "", time: new Date().toTimeString().slice(0, 5), date: todayStr(), notes: "" });
    setShowAdd(false);
    reload();
  };

  const remove = async (id: string) => { await api.feeding.delete(id); reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Utensils size={16} /> Feeding Log</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Log Feed</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Feeding">
        <div className="space-y-3">
          <Input label="Food" placeholder="e.g., Kibble, Wet food" value={form.food} onChange={(e) => setForm({ ...form, food: e.target.value })} />
          <Input label="Amount" placeholder="e.g., 1 cup, 1 can" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input label="Time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
          <Input label="Notes" placeholder="Optional" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <Button onClick={addLog} className="w-full" disabled={!form.food.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {logs.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No feeding logs yet</p>
      ) : (
        <div className="space-y-2">
          {logs.slice(0, 10).map((l) => (
            <div key={l.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group">
              <div className="text-lg">🍽️</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800">{l.food}{l.amount && ` — ${l.amount}`}</div>
                <div className="text-xs text-gray-400">{formatDate(l.date)} at {formatTime(l.time)}{l.notes && ` · ${l.notes}`}</div>
              </div>
              <button onClick={() => remove(l.id)} className="p-1 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition">
                <Trash2 size={14} className="text-red-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Medication Section ──────────────────────────────────────────
function MedicationSection({ pet, meds, reload }: { pet: Pet; meds: any[]; reload: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", dosage: "", frequency: "daily", startDate: todayStr(), endDate: "", notes: "" });

  const addMed = async () => {
    if (!form.name.trim()) return;
    await api.medications.create({ ...form, petId: pet.id });
    setForm({ name: "", dosage: "", frequency: "daily", startDate: todayStr(), endDate: "", notes: "" });
    setShowAdd(false);
    reload();
  };

  const toggleActive = async (id: string, active: boolean) => { await api.medications.toggleActive(id, !active); reload(); };
  const remove = async (id: string) => { await api.medications.delete(id); reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Pill size={16} /> Medications</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Medication">
        <div className="space-y-3">
          <Input label="Medication Name" placeholder="e.g., Heartgard" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Dosage" placeholder="e.g., 1 tablet, 0.5 ml" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} />
          <Select label="Frequency" options={["daily", "twice daily", "weekly", "monthly", "as needed"]} value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <Input label="Notes" placeholder="Optional" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <Button onClick={addMed} className="w-full" disabled={!form.name.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {meds.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No medications tracked</p>
      ) : (
        <div className="space-y-2">
          {meds.map((m) => (
            <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${m.active ? "bg-emerald-400" : "bg-gray-300"}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800">{m.name}{m.dosage && ` — ${m.dosage}`}</div>
                <div className="text-xs text-gray-400">{m.frequency} · Started {formatDate(m.startDate)}{m.endDate && ` · Until ${formatDate(m.endDate)}`}</div>
              </div>
              <button onClick={() => toggleActive(m.id, m.active)} className="p-1.5 rounded-lg hover:bg-gray-200 transition">
                {m.active ? <CheckCircle2 size={16} className="text-emerald-500" /> : <AlertCircle size={16} className="text-gray-400" />}
              </button>
              <button onClick={() => remove(m.id)} className="p-1 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition">
                <Trash2 size={14} className="text-red-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Vet Section ─────────────────────────────────────────────────
function VetSection({ pet, visits, reload }: { pet: Pet; visits: any[]; reload: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: todayStr(), vet: "", reason: "", diagnosis: "", treatment: "", nextVisit: "", cost: "", notes: "" });

  const addVisit = async () => {
    if (!form.reason.trim()) return;
    await api.vetVisits.create({ ...form, petId: pet.id });
    setForm({ date: todayStr(), vet: "", reason: "", diagnosis: "", treatment: "", nextVisit: "", cost: "", notes: "" });
    setShowAdd(false);
    reload();
  };

  const remove = async (id: string) => { await api.vetVisits.delete(id); reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Stethoscope size={16} /> Vet Visits</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Visit</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Vet Visit">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input label="Veterinarian" placeholder="Dr. Smith" value={form.vet} onChange={(e) => setForm({ ...form, vet: e.target.value })} />
          </div>
          <Input label="Reason" placeholder="e.g., Annual checkup" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          <Input label="Diagnosis" placeholder="Optional" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
          <Input label="Treatment" placeholder="Optional" value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Next Visit" type="date" value={form.nextVisit} onChange={(e) => setForm({ ...form, nextVisit: e.target.value })} />
            <Input label="Cost ($)" type="number" placeholder="0.00" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button onClick={addVisit} className="w-full" disabled={!form.reason.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {visits.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No vet visits recorded</p>
      ) : (
        <div className="space-y-2">
          {visits.map((v) => (
            <div key={v.id} className="p-3 bg-gray-50 rounded-xl group">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-gray-800">{v.reason}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {formatDate(v.date)}{v.vet && ` · ${v.vet}`}{v.cost && ` · $${v.cost}`}
                  </div>
                  {v.diagnosis && <div className="text-xs text-gray-500 mt-1">Diagnosis: {v.diagnosis}</div>}
                  {v.treatment && <div className="text-xs text-gray-500">Treatment: {v.treatment}</div>}
                  {v.nextVisit && (
                    <div className="text-xs text-indigo-500 mt-1 flex items-center gap-1">
                      <Calendar size={11} /> Next visit: {formatDate(v.nextVisit)}
                    </div>
                  )}
                </div>
                <button onClick={() => remove(v.id)} className="p-1 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition">
                  <Trash2 size={14} className="text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Weight Section ──────────────────────────────────────────────
function WeightSection({ pet, history, reload }: { pet: Pet; history: any[]; reload: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: todayStr(), weight: "" });

  const addWeight = async () => {
    if (!form.weight) return;
    await api.weight.create({ ...form, petId: pet.id });
    setForm({ date: todayStr(), weight: "" });
    setShowAdd(false);
    reload();
  };

  const remove = async (id: string) => { await api.weight.delete(id); reload(); };
  const maxW = Math.max(...history.map((h) => parseFloat(h.weight) || 0), 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Weight size={16} /> Weight History</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Log Weight</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Weight">
        <div className="space-y-3">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Input label="Weight (lbs)" type="number" step="0.1" placeholder="e.g., 25.5" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
          <Button onClick={addWeight} className="w-full" disabled={!form.weight}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {history.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No weight records</p>
      ) : (
        <div>
          <div className="flex items-end gap-1 h-24 mb-3 px-1">
            {history.slice(0, 12).reverse().map((h) => {
              const pct = ((parseFloat(h.weight) || 0) / maxW) * 100;
              return (
                <div key={h.id} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500 font-medium">{h.weight}</span>
                  <div className="w-full bg-indigo-400 rounded-t-md transition-all" style={{ height: `${Math.max(pct, 8)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5">
            {history.slice(0, 5).map((h) => (
              <div key={h.id} className="flex items-center justify-between text-sm px-1 group">
                <span className="text-gray-500">{formatDate(h.date)}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{h.weight} lbs</span>
                  <button onClick={() => remove(h.id)} className="p-0.5 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition">
                    <Trash2 size={12} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Pet Detail View ─────────────────────────────────────────────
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

  const tabs = [
    { id: "care", label: "Daily Care", icon: <Activity size={14} /> },
    { id: "feeding", label: "Feeding", icon: <Utensils size={14} /> },
    { id: "meds", label: "Meds", icon: <Pill size={14} /> },
    { id: "vet", label: "Vet", icon: <Stethoscope size={14} /> },
    { id: "weight", label: "Weight", icon: <Weight size={14} /> },
  ];

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3 transition">
        <ArrowLeft size={16} /> All Pets
      </button>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-3xl shadow-sm">
          {petAvatars[pet.type]}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">{pet.name}</h2>
            <button onClick={onEdit} className="p-1 rounded-lg hover:bg-gray-100 transition"><Edit3 size={14} className="text-gray-400" /></button>
          </div>
          <div className="flex flex-wrap gap-2 mt-1">
            <Badge className="bg-indigo-50 text-indigo-600">{pet.type === "dog" ? "Dog" : "Cat"}</Badge>
            {pet.breed && <Badge className="bg-gray-100 text-gray-600">{pet.breed}</Badge>}
            {age && <Badge className="bg-amber-50 text-amber-600">{age}</Badge>}
            {pet.weight && <Badge className="bg-emerald-50 text-emerald-600">{pet.weight} lbs</Badge>}
          </div>
        </div>
      </div>

      <div className="flex gap-1 mb-5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
              tab === t.id ? "bg-indigo-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <Card className="p-5">
        {tab === "care" && <DailyCareTracker pet={pet} careRoutinesToday={todayCare} reload={reload} />}
        {tab === "feeding" && <FeedingSection pet={pet} logs={feedingLogs} reload={reload} />}
        {tab === "meds" && <MedicationSection pet={pet} meds={meds} reload={reload} />}
        {tab === "vet" && <VetSection pet={pet} visits={visits} reload={reload} />}
        {tab === "weight" && <WeightSection pet={pet} history={weights} reload={reload} />}
      </Card>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────
function Dashboard({ data, onSelectPet }: { data: AppData; onSelectPet: (id: string) => void }) {
  const today = todayStr();
  const upcomingVets = data.vetVisits
    .filter((v) => v.nextVisit && v.nextVisit >= today)
    .sort((a, b) => a.nextVisit.localeCompare(b.nextVisit))
    .slice(0, 3);
  const activeMeds = data.medications.filter((m) => m.active);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-indigo-600">{data.pets.length}</div>
          <div className="text-xs text-gray-500 mt-1">Pets</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{activeMeds.length}</div>
          <div className="text-xs text-gray-500 mt-1">Active Meds</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{upcomingVets.length}</div>
          <div className="text-xs text-gray-500 mt-1">Upcoming Visits</div>
        </Card>
      </div>

      {data.pets.length > 0 && (
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Today&apos;s Progress</h3>
          <div className="space-y-3">
            {data.pets.map((pet) => {
              const types = careTypes[pet.type] || careTypes.dog;
              const todayLogs = data.careRoutines.filter((r) => r.petId === pet.id && r.date === today);
              const pct = types.length > 0 ? Math.round((todayLogs.length / types.length) * 100) : 0;
              return (
                <button key={pet.id} onClick={() => onSelectPet(pet.id)} className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition">
                  <span className="text-xl">{petAvatars[pet.type]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800">{pet.name}</span>
                      <span className="text-xs text-gray-400">{todayLogs.length}/{types.length}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-300" />
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {upcomingVets.length > 0 && (
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Calendar size={16} /> Upcoming Vet Visits</h3>
          <div className="space-y-2">
            {upcomingVets.map((v) => {
              const pet = data.pets.find((p) => p.id === v.petId);
              return (
                <div key={v.id} className="flex items-center gap-3 p-2 bg-amber-50 rounded-xl">
                  <span className="text-lg">{pet ? petAvatars[pet.type] : "🐾"}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{pet?.name} — {v.reason}</div>
                    <div className="text-xs text-amber-600">{formatDate(v.nextVisit)}{v.vet && ` · ${v.vet}`}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {activeMeds.length > 0 && (
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Pill size={16} /> Active Medications</h3>
          <div className="space-y-2">
            {activeMeds.map((m) => {
              const pet = data.pets.find((p) => p.id === m.petId);
              return (
                <div key={m.id} className="flex items-center gap-3 p-2 bg-indigo-50 rounded-xl">
                  <span className="text-lg">{pet ? petAvatars[pet.type] : "🐾"}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{pet?.name} — {m.name}</div>
                    <div className="text-xs text-indigo-500">{m.dosage && `${m.dosage} · `}{m.frequency}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────
export default function Home() {
  const { data, loading, reload } = useAppData();
  const [view, setView] = useState<"home" | "pets" | "detail">("home");
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [showAddPet, setShowAddPet] = useState(false);
  const [editingPet, setEditingPet] = useState<any>(null);

  const selectedPet = data.pets.find((p) => p.id === selectedPetId);

  const savePet = async (form: any) => {
    if (editingPet?.id) {
      await api.pets.update({ ...form, id: editingPet.id });
    } else {
      await api.pets.create(form);
    }
    setShowAddPet(false);
    setEditingPet(null);
    reload();
  };

  const selectPet = (id: string) => {
    setSelectedPetId(id);
    setView("detail");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-bounce">🐾</div>
          <p className="text-sm text-gray-500">Loading PetCare...</p>
        </div>
      </div>
    );
  }

  const nav = [
    { id: "home" as const, label: "Home", icon: <Heart size={20} /> },
    { id: "pets" as const, label: "Pets", icon: <PawPrint size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-100 px-5 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <PawPrint size={18} className="text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">PetCare</h1>
          </div>
          <Button size="sm" onClick={() => { setEditingPet(null); setShowAddPet(true); }}>
            <Plus size={16} /> Add Pet
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-5 py-6 pb-24">
        <Modal open={showAddPet} onClose={() => { setShowAddPet(false); setEditingPet(null); }} title={editingPet ? "Edit Pet" : "Add a Pet"}>
          <AddPetForm onSave={savePet} onCancel={() => { setShowAddPet(false); setEditingPet(null); }} editPet={editingPet} />
        </Modal>

        {view === "detail" && selectedPet ? (
          <PetDetail
            pet={selectedPet}
            data={data}
            reload={reload}
            onBack={() => setView("home")}
            onEdit={() => { setEditingPet({ ...selectedPet }); setShowAddPet(true); }}
          />
        ) : view === "pets" ? (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">My Pets</h2>
            {data.pets.length === 0 ? (
              <EmptyState
                icon="🐾"
                title="No pets yet"
                description="Add your first pet to start tracking their care."
                action={<Button onClick={() => { setEditingPet(null); setShowAddPet(true); }}><Plus size={16} /> Add Pet</Button>}
              />
            ) : (
              <div className="space-y-3">
                {data.pets.map((pet) => {
                  const age = calcAge(pet.birthDate);
                  return (
                    <Card key={pet.id} className="p-4" onClick={() => selectPet(pet.id)}>
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-2xl">
                          {petAvatars[pet.type]}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{pet.name}</h3>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {pet.breed && <Badge className="bg-gray-100 text-gray-500">{pet.breed}</Badge>}
                            {age && <Badge className="bg-amber-50 text-amber-600">{age}</Badge>}
                            {pet.weight && <Badge className="bg-emerald-50 text-emerald-600">{pet.weight} lbs</Badge>}
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-gray-300" />
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Dashboard</h2>
            {data.pets.length === 0 ? (
              <EmptyState
                icon="🐾"
                title="Welcome to PetCare"
                description="Add your first pet to get started with tracking their daily care, health, and well-being."
                action={<Button onClick={() => { setEditingPet(null); setShowAddPet(true); }}><Plus size={16} /> Add Your First Pet</Button>}
              />
            ) : (
              <Dashboard data={data} onSelectPet={selectPet} />
            )}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-2 pb-3">
        <div className="max-w-lg mx-auto flex justify-around">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => { setView(n.id); setSelectedPetId(null); }}
              className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition ${
                (view === n.id || (n.id === "home" && view === "detail")) ? "text-indigo-600" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {n.icon}
              <span className="text-xs font-medium">{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
