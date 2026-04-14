"use client";

import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import {
  PawPrint, Heart, Pill, Utensils, Stethoscope,
  Plus, Trash2, Save, Activity, Weight,
  CheckCircle2, AlertCircle, ArrowLeft, ChevronRight, Calendar, Edit3,
  User, Users, X, Check, Camera, Image as ImageIcon, Upload,
} from "lucide-react";
import { Badge, Card, Button, Input, Select, EmptyState, Modal } from "@/components/ui";
import { api } from "@/lib/api";
import { resizeImage } from "@/lib/utils";
import {
  petAvatars, breedOptions, careTypes,
  formatDate, formatTime, todayStr, calcAge,
  genderOptions, foodTypeOptions, vaccinationStatusOptions,
  trainingStatusOptions, walkScheduleOptions, walkDurationOptions,
  temperamentOptions, commonMedications,
} from "@/lib/constants";

// ─── Types ───────────────────────────────────────────────────────
type Pet = {
  id: string; name: string; type: "dog" | "cat"; breed?: string;
  birthDate?: string; weight?: number; color?: string;
  microchip?: string; notes?: string;
  avatarUrl?: string; coverUrl?: string;
  gender?: string; spayedNeutered?: boolean; adoptionDate?: string;
  foodBrand?: string; foodType?: string; portionSize?: string;
  feedingTimesPerDay?: number; dietaryRestrictions?: string; allergies?: string;
  medicalConditions?: string; vaccinationStatus?: string;
  insuranceProvider?: string; emergencyVetContact?: string;
  temperament?: string; likes?: string; dislikes?: string;
  trainingStatus?: string;
  walkSchedule?: string; walkDuration?: string; walkNotes?: string;
};
type AppData = {
  pets: Pet[];
  feedingLogs: any[];
  medications: any[];
  vetVisits: any[];
  weightHistory: any[];
  careRoutines: any[];
};

type HouseholdMember = { id: string; name: string; avatar: string; photoUrl?: string };
const MemberContext = createContext<{ member: HouseholdMember | null }>({ member: null });
function useActiveMember() { return useContext(MemberContext).member; }

const MEMBER_EMOJIS = ["👤", "👩", "👨", "👧", "👦", "👵", "👴", "🧑", "👱", "🧔"];

// ─── Member Avatar ──────────────────────────────────────────────
function MemberAvatar({ member, size = "md" }: { member: HouseholdMember; size?: "sm" | "md" | "lg" }) {
  const dims = { sm: "w-8 h-8 text-sm", md: "w-11 h-11 text-lg", lg: "w-16 h-16 text-2xl" };
  return (
    <div className={`${dims[size]} rounded-full overflow-hidden flex-shrink-0 shadow-sm`}>
      {member.photoUrl ? (
        <img src={member.photoUrl} alt={member.name} className="w-full h-full object-cover" />
      ) : (
        <div className={`w-full h-full bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center`}>
          <span>{member.avatar}</span>
        </div>
      )}
    </div>
  );
}

// ─── Member Photo Upload ────────────────────────────────────────
function MemberPhotoInput({ onPhoto }: { onPhoto: (dataUrl: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <button onClick={() => inputRef.current?.click()}
        className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center hover:bg-indigo-100 transition" title="Upload photo">
        <Camera size={16} />
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) { const url = await resizeImage(f, 200); onPhoto(url); }
          e.target.value = "";
        }} />
    </>
  );
}

// ─── Household Setup Screen ─────────────────────────────────────
function HouseholdSetup({ onDone }: { onDone: () => void }) {
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("👤");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const addMember = async () => {
    if (!name.trim()) return;
    await api.household.create({ name: name.trim(), avatar: emoji, photoUrl });
    setName(""); setEmoji("👤"); setPhotoUrl(null);
    const updated = await api.household.list();
    setMembers(updated);
  };

  const removeMember = async (id: string) => {
    await api.household.delete(id);
    const updated = await api.household.list();
    setMembers(updated);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200/50">
            <Users size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Who takes care of your pets?</h1>
          <p className="text-sm text-gray-500 mt-2">Add household members to track who does what</p>
        </div>

        <Card className="p-5 mb-4">
          {photoUrl ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-full overflow-hidden shadow-sm">
                <img src={photoUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="text-sm text-gray-500">Photo added</span>
              <button onClick={() => setPhotoUrl(null)} className="ml-auto text-xs text-red-400 hover:text-red-600">Remove</button>
            </div>
          ) : (
            <div className="flex gap-2 mb-3 flex-wrap items-center">
              {MEMBER_EMOJIS.map((e) => (
                <button key={e} onClick={() => setEmoji(e)}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition ${emoji === e ? "bg-indigo-100 ring-2 ring-indigo-500" : "hover:bg-gray-100"}`}
                >{e}</button>
              ))}
              <MemberPhotoInput onPhoto={(url) => setPhotoUrl(url)} />
            </div>
          )}
          <div className="flex gap-2">
            <Input placeholder="Name" value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") addMember(); }} />
            <Button onClick={addMember} disabled={!name.trim()}><Plus size={16} /></Button>
          </div>
        </Card>

        {members.length > 0 && (
          <Card className="p-4 mb-4">
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50">
                  <MemberAvatar member={m} size="sm" />
                  <span className="flex-1 font-semibold text-gray-800">{m.name}</span>
                  <button onClick={() => removeMember(m.id)} className="p-1 rounded-lg hover:bg-red-50 transition">
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {members.length > 0 && (
          <Button onClick={onDone} className="w-full" size="lg">Get Started</Button>
        )}
      </div>
    </div>
  );
}

// ─── Member Picker Screen ───────────────────────────────────────
function MemberPicker({ members, onSelect, onManage, appName, appLogo }: {
  members: HouseholdMember[]; onSelect: (m: HouseholdMember) => void; onManage: () => void;
  appName: string; appLogo: string | null;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {appLogo ? (
            <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg">
              <img src={appLogo} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200/50">
              <PawPrint size={28} className="text-white" />
            </div>
          )}
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight mb-1">{appName}</h1>
          <p className="text-sm text-gray-500">Who&apos;s logging in?</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {members.map((m) => (
            <Card key={m.id} className="p-5 text-center" onClick={() => onSelect(m)}>
              <div className="flex justify-center mb-2">
                <MemberAvatar member={m} size="lg" />
              </div>
              <div className="font-bold text-gray-900">{m.name}</div>
            </Card>
          ))}
        </div>
        <button onClick={onManage} className="w-full mt-4 text-sm text-gray-400 hover:text-gray-600 transition py-2">
          Manage household members
        </button>
      </div>
    </div>
  );
}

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
          api.pets.list(), api.feeding.list(), api.medications.list(),
          api.vetVisits.list(), api.weight.list(), api.careRoutines.list(),
        ]);
      setData({ pets, feedingLogs, medications, vetVisits, weightHistory, careRoutines });
    } catch (e) { console.error("Failed to load data:", e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, reload };
}

// ─── Photo Upload ───────────────────────────────────────────────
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
      <div className="text-xs text-gray-400 mt-1">or drag &amp; drop</div>
    </div>
  );
}

// ─── Photo Gallery ──────────────────────────────────────────────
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
        <Input label="Caption (optional)" placeholder="What&apos;s in this photo?" value={caption}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCaption(e.target.value)} />
      </div>
      <div className="mb-6">
        <PhotoUpload onUpload={uploadPhoto} maxDim={800} label="Tap to add photos" />
        {uploading && <p className="text-xs text-indigo-500 text-center mt-2">Uploading...</p>}
      </div>
      {photos.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No photos yet</p>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {photos.map((p: any) => (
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

// ─── Inline Editable Field ──────────────────────────────────────
function InlineField({
  label, value, type = "text", options, onSave,
}: {
  label: string; value: string | number | boolean | null | undefined;
  type?: "text" | "select" | "toggle" | "date" | "number" | "textarea";
  options?: string[];
  onSave: (val: any) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ""));

  const save = () => {
    const v = type === "number" ? (draft ? parseFloat(draft) : null) : (draft || null);
    onSave(v);
    setEditing(false);
  };

  const cancel = () => { setDraft(String(value ?? "")); setEditing(false); };

  if (type === "toggle") {
    return (
      <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
        <span className="text-sm text-gray-500">{label}</span>
        <button
          onClick={() => onSave(!value)}
          className={`relative w-10 h-5.5 rounded-full transition-colors ${value ? "bg-emerald-500" : "bg-gray-300"}`}
        >
          <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-all ${value ? "left-5" : "left-0.5"}`} />
        </button>
      </div>
    );
  }
  const displayVal = type === "date" && value ? formatDate(String(value)) : String(value ?? "");

  if (!editing) {
    return (
      <button
        onClick={() => { setDraft(String(value ?? "")); setEditing(true); }}
        className="w-full flex items-center justify-between py-2.5 border-b border-gray-50 group text-left"
      >
        <span className="text-sm text-gray-500">{label}</span>
        <span className={`text-sm ${value ? "text-gray-800" : "text-gray-300 italic"}`}>
          {displayVal || "Tap to add"}
        </span>
      </button>
    );
  }

  return (
    <div className="py-2.5 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 -mx-3 px-3 rounded-lg">
      <label className="text-xs font-semibold text-indigo-600 mb-1 block">{label}</label>
      <div className="flex items-center gap-2">
        {type === "select" && options ? (
          <select
            className="flex-1 px-2 py-1.5 border border-indigo-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={draft} onChange={(e) => setDraft(e.target.value)}
          >
            <option value="">None</option>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : type === "textarea" ? (
          <textarea
            className="flex-1 px-2 py-1.5 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus
          />
        ) : (
          <input
            type={type} className="flex-1 px-2 py-1.5 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus
            onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") cancel(); }}
          />
        )}
        <button onClick={save} className="p-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transition">
          <Check size={14} />
        </button>
        <button onClick={cancel} className="p-1.5 rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300 transition">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

// ─── Profile Section (inline editable) ──────────────────────────
function ProfileSection({ pet, reload }: { pet: Pet; reload: () => void }) {
  const updateField = async (field: string, value: any) => {
    await api.pets.update({ ...pet, [field]: value, id: pet.id });
    reload();
  };

  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Basics</h4>
        <div className="bg-white rounded-xl p-3">
          <InlineField label="Gender" value={pet.gender} type="select" options={genderOptions} onSave={(v) => updateField("gender", v)} />
          <InlineField label="Spayed / Neutered" value={pet.spayedNeutered} type="toggle" onSave={(v) => updateField("spayedNeutered", v)} />
          <InlineField label="Adoption Date" value={pet.adoptionDate} type="date" onSave={(v) => updateField("adoptionDate", v)} />
          <InlineField label="Color / Markings" value={pet.color} onSave={(v) => updateField("color", v)} />
          <InlineField label="Microchip #" value={pet.microchip} onSave={(v) => updateField("microchip", v)} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Diet &amp; Feeding</h4>
        <div className="bg-white rounded-xl p-3">
          <InlineField label="Food Brand" value={pet.foodBrand} onSave={(v) => updateField("foodBrand", v)} />
          <InlineField label="Food Type" value={pet.foodType} type="select" options={foodTypeOptions} onSave={(v) => updateField("foodType", v)} />
          <InlineField label="Portion Size" value={pet.portionSize} onSave={(v) => updateField("portionSize", v)} />
          <InlineField label="Meals Per Day" value={pet.feedingTimesPerDay} type="number" onSave={(v) => updateField("feedingTimesPerDay", v)} />
          <InlineField label="Dietary Restrictions" value={pet.dietaryRestrictions} type="textarea" onSave={(v) => updateField("dietaryRestrictions", v)} />
          <InlineField label="Allergies" value={pet.allergies} type="textarea" onSave={(v) => updateField("allergies", v)} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Medical Profile</h4>
        <div className="bg-white rounded-xl p-3">
          <InlineField label="Medical Conditions" value={pet.medicalConditions} type="textarea" onSave={(v) => updateField("medicalConditions", v)} />
          <InlineField label="Vaccination Status" value={pet.vaccinationStatus} type="select" options={vaccinationStatusOptions} onSave={(v) => updateField("vaccinationStatus", v)} />
          <InlineField label="Insurance Provider" value={pet.insuranceProvider} onSave={(v) => updateField("insuranceProvider", v)} />
          <InlineField label="Emergency Vet Contact" value={pet.emergencyVetContact} onSave={(v) => updateField("emergencyVetContact", v)} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Personality &amp; Notes</h4>
        <div className="bg-white rounded-xl p-3">
          <InlineField label="Temperament" value={pet.temperament} type="select" options={temperamentOptions} onSave={(v) => updateField("temperament", v)} />
          <InlineField label="Likes" value={pet.likes} type="textarea" onSave={(v) => updateField("likes", v)} />
          <InlineField label="Dislikes" value={pet.dislikes} type="textarea" onSave={(v) => updateField("dislikes", v)} />
          <InlineField label="Training Status" value={pet.trainingStatus} type="select" options={trainingStatusOptions} onSave={(v) => updateField("trainingStatus", v)} />
          <InlineField label="Notes" value={pet.notes} type="textarea" onSave={(v) => updateField("notes", v)} />
        </div>
      </div>

      {pet.type === "dog" && (
        <div>
          <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Walking Schedule</h4>
          <div className="bg-white rounded-xl p-3">
            <InlineField label="Frequency" value={pet.walkSchedule} type="select" options={walkScheduleOptions} onSave={(v) => updateField("walkSchedule", v)} />
            <InlineField label="Duration" value={pet.walkDuration} type="select" options={walkDurationOptions} onSave={(v) => updateField("walkDuration", v)} />
            <InlineField label="Walk Notes" value={pet.walkNotes} type="textarea" onSave={(v) => updateField("walkNotes", v)} />
          </div>
        </div>
      )}
    </div>
  );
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
            className={`flex-1 py-3 rounded-xl text-center text-2xl border-2 transition-all ${
              form.type === t ? "border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-md shadow-indigo-100/50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            {petAvatars[t]}
            <span className="text-sm block mt-1 font-semibold">{t === "dog" ? "Dog" : "Cat"}</span>
          </button>
        ))}
      </div>
      <Input label="Name" placeholder="e.g., Buddy" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("name", e.target.value)} />
      <Select
        label="Breed"
        options={[{ value: "", label: "Select breed..." }, ...breedOptions[form.type].map((b: string) => ({ value: b, label: b }))]}
        value={form.breed}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set("breed", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Birth Date" type="date" value={form.birthDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("birthDate", e.target.value)} />
        <Input label="Weight (lbs)" type="number" placeholder="e.g., 25" value={form.weight} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("weight", e.target.value)} />
      </div>
      <Input label="Color / Markings" placeholder="e.g., Golden" value={form.color} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("color", e.target.value)} />
      <Input label="Microchip #" placeholder="Optional" value={form.microchip} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set("microchip", e.target.value)} />
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
        <textarea
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none bg-gray-50/50 focus:bg-white transition"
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
  const member = useActiveMember();

  const toggle = async (typeId: string) => {
    const existing = careRoutinesToday.find((l: any) => l.typeId === typeId);
    if (existing) {
      await api.careRoutines.delete(existing.id);
    } else {
      await api.careRoutines.create({
        petId: pet.id, typeId, date: today,
        time: new Date().toTimeString().slice(0, 5),
        loggedBy: member?.name || null,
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
        <h3 className="font-bold text-gray-800">Today&apos;s Care</h3>
        <Badge className={pct === 100 ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}>
          {completed}/{total} done
        </Badge>
      </div>
      <div className="relative h-2.5 bg-gray-100 rounded-full mb-4 overflow-hidden">
        <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => {
          const done = careRoutinesToday.some((l: any) => l.typeId === t.id);
          const log = careRoutinesToday.find((l: any) => l.typeId === t.id);
          return (
            <button
              key={t.id}
              onClick={() => toggle(t.id)}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                done ? "border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50" : "border-gray-100 hover:border-gray-200 bg-white"
              }`}
            >
              <span className="text-xl">{t.icon}</span>
              <div className="text-left flex-1 min-w-0">
                <div className={`text-sm font-semibold ${done ? "text-emerald-700" : "text-gray-700"}`}>{t.label}</div>
                {done && log && <div className="text-xs text-emerald-500">{formatTime(log.time)}{log.loggedBy && ` · ${log.loggedBy}`}</div>}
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
  const member = useActiveMember();

  const addLog = async () => {
    if (!form.food.trim()) return;
    await api.feeding.create({ ...form, petId: pet.id, loggedBy: member?.name || null });
    setForm({ food: "", amount: "", time: new Date().toTimeString().slice(0, 5), date: todayStr(), notes: "" });
    setShowAdd(false);
    reload();
  };

  const remove = async (id: string) => { await api.feeding.delete(id); reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Utensils size={16} /> Feeding Log</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Log Feed</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Feeding">
        <div className="space-y-3">
          <Input label="Food" placeholder="e.g., Kibble, Wet food" value={form.food} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, food: e.target.value })} />
          <Input label="Amount" placeholder="e.g., 1 cup, 1 can" value={form.amount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, amount: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, date: e.target.value })} />
            <Input label="Time" type="time" value={form.time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, time: e.target.value })} />
          </div>
          <Input label="Notes" placeholder="Optional" value={form.notes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, notes: e.target.value })} />
          <Button onClick={addLog} className="w-full" disabled={!form.food.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {logs.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No feeding logs yet</p>
      ) : (
        <div className="space-y-2">
          {logs.slice(0, 10).map((l: any) => (
            <div key={l.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-indigo-50/30 rounded-xl group">
              <div className="text-lg">🍽️</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-800">{l.food}{l.amount && ` — ${l.amount}`}</div>
                <div className="text-xs text-gray-400">{l.loggedBy && `${l.loggedBy} · `}{formatDate(l.date)} at {formatTime(l.time)}{l.notes && ` · ${l.notes}`}</div>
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
  const member = useActiveMember();

  const addMed = async () => {
    if (!form.name.trim()) return;
    await api.medications.create({ ...form, petId: pet.id, loggedBy: member?.name || null });
    setForm({ name: "", dosage: "", frequency: "daily", startDate: todayStr(), endDate: "", notes: "" });
    setShowAdd(false);
    reload();
  };

  const toggleActive = async (id: string, active: boolean) => { await api.medications.toggleActive(id, !active); reload(); };
  const remove = async (id: string) => { await api.medications.delete(id); reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Pill size={16} /> Medications</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Medication">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quick Select</label>
            <select
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 focus:bg-white transition"
              value=""
              onChange={(e) => {
                const presets = commonMedications[pet.type] || commonMedications.dog;
                const preset = presets.find((p) => p.name === e.target.value);
                if (preset) setForm({ ...form, name: preset.name, dosage: preset.dosage });
              }}
            >
              <option value="">Choose a common medication...</option>
              {(commonMedications[pet.type] || commonMedications.dog).map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <Input label="Medication Name" placeholder="e.g., Heartgard" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, name: e.target.value })} />
          <Input label="Dosage" placeholder="e.g., 1 tablet, 0.5 ml" value={form.dosage} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, dosage: e.target.value })} />
          <Select label="Frequency" options={["daily", "twice daily", "weekly", "monthly", "as needed"]} value={form.frequency} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, frequency: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, startDate: e.target.value })} />
            <Input label="End Date" type="date" value={form.endDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <Input label="Notes" placeholder="Optional" value={form.notes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, notes: e.target.value })} />
          <Button onClick={addMed} className="w-full" disabled={!form.name.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {meds.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No medications tracked</p>
      ) : (
        <div className="space-y-2">
          {meds.map((m: any) => (
            <div key={m.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-indigo-50/30 rounded-xl group">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${m.active ? "bg-emerald-400" : "bg-gray-300"}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-800">{m.name}{m.dosage && ` — ${m.dosage}`}</div>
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
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Stethoscope size={16} /> Vet Visits</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Visit</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Vet Visit">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, date: e.target.value })} />
            <Input label="Veterinarian" placeholder="Dr. Smith" value={form.vet} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, vet: e.target.value })} />
          </div>
          <Input label="Reason" placeholder="e.g., Annual checkup" value={form.reason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, reason: e.target.value })} />
          <Input label="Diagnosis" placeholder="Optional" value={form.diagnosis} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, diagnosis: e.target.value })} />
          <Input label="Treatment" placeholder="Optional" value={form.treatment} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, treatment: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Next Visit" type="date" value={form.nextVisit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, nextVisit: e.target.value })} />
            <Input label="Cost ($)" type="number" placeholder="0.00" value={form.cost} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, cost: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
            <textarea className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none bg-gray-50/50 focus:bg-white transition" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button onClick={addVisit} className="w-full" disabled={!form.reason.trim()}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {visits.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No vet visits recorded</p>
      ) : (
        <div className="space-y-2">
          {visits.map((v: any) => (
            <div key={v.id} className="p-3 bg-gradient-to-r from-gray-50 to-indigo-50/30 rounded-xl group">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-semibold text-gray-800">{v.reason}</div>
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
  const maxW = Math.max(...history.map((h: any) => parseFloat(h.weight) || 0), 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Weight size={16} /> Weight History</h3>
        <Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} /> Log Weight</Button>
      </div>
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Log Weight">
        <div className="space-y-3">
          <Input label="Date" type="date" value={form.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, date: e.target.value })} />
          <Input label="Weight (lbs)" type="number" step="0.1" placeholder="e.g., 25.5" value={form.weight} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, weight: e.target.value })} />
          <Button onClick={addWeight} className="w-full" disabled={!form.weight}><Save size={16} /> Save</Button>
        </div>
      </Modal>
      {history.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No weight records</p>
      ) : (
        <div>
          <div className="flex items-end gap-1 h-24 mb-3 px-1">
            {history.slice(0, 12).reverse().map((h: any) => {
              const pct = ((parseFloat(h.weight) || 0) / maxW) * 100;
              return (
                <div key={h.id} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500 font-semibold">{h.weight}</span>
                  <div className="w-full bg-gradient-to-t from-indigo-500 to-purple-500 rounded-t-md transition-all" style={{ height: `${Math.max(pct, 8)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5">
            {history.slice(0, 5).map((h: any) => (
              <div key={h.id} className="flex items-center justify-between text-sm px-1 group">
                <span className="text-gray-500">{formatDate(h.date)}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800">{h.weight} lbs</span>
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

  const feedingLogs = data.feedingLogs.filter((l: any) => l.petId === pet.id);
  const meds = data.medications.filter((m: any) => m.petId === pet.id);
  const visits = data.vetVisits.filter((v: any) => v.petId === pet.id);
  const weights = data.weightHistory.filter((w: any) => w.petId === pet.id);
  const todayCare = data.careRoutines.filter((r: any) => r.petId === pet.id && r.date === today);

  const handleAvatarUpload = async (file: File) => {
    const url = await resizeImage(file, 400);
    await api.pets.update({ id: pet.id, avatarUrl: url });
    reload();
  };
  const handleCoverUpload = async (file: File) => {
    const url = await resizeImage(file, 1200);
    await api.pets.update({ id: pet.id, coverUrl: url });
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
        <label className="absolute bottom-2 right-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer hover:bg-white/30 transition flex items-center gap-1.5">
          <Camera size={14} /> Change Cover
          <input type="file" accept="image/*" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) handleCoverUpload(f);
              e.target.value = "";
            }} />
        </label>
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
                  if (f) handleAvatarUpload(f);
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

// ─── Dashboard ───────────────────────────────────────────────────
function Dashboard({ data, onSelectPet }: { data: AppData; onSelectPet: (id: string) => void }) {
  const today = todayStr();
  const upcomingVets = data.vetVisits
    .filter((v: any) => v.nextVisit && v.nextVisit >= today)
    .sort((a: any, b: any) => a.nextVisit.localeCompare(b.nextVisit))
    .slice(0, 3);
  const activeMeds = data.medications.filter((m: any) => m.active);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center !bg-gradient-to-br !from-indigo-500 !to-purple-600 !border-indigo-400">
          <div className="text-2xl font-extrabold text-white">{data.pets.length}</div>
          <div className="text-xs text-indigo-100 mt-1 font-medium">Pets</div>
        </Card>
        <Card className="p-4 text-center !bg-gradient-to-br !from-emerald-500 !to-teal-600 !border-emerald-400">
          <div className="text-2xl font-extrabold text-white">{activeMeds.length}</div>
          <div className="text-xs text-emerald-100 mt-1 font-medium">Active Meds</div>
        </Card>
        <Card className="p-4 text-center !bg-gradient-to-br !from-amber-500 !to-orange-600 !border-amber-400">
          <div className="text-2xl font-extrabold text-white">{upcomingVets.length}</div>
          <div className="text-xs text-amber-100 mt-1 font-medium">Upcoming Visits</div>
        </Card>
      </div>

      {data.pets.length > 0 && (
        <Card className="p-5">
          <h3 className="font-bold text-gray-800 mb-3">Today&apos;s Progress</h3>
          <div className="space-y-3">
            {data.pets.map((pet: Pet) => {
              const types = careTypes[pet.type] || careTypes.dog;
              const todayLogs = data.careRoutines.filter((r: any) => r.petId === pet.id && r.date === today);
              const pct = types.length > 0 ? Math.round((todayLogs.length / types.length) * 100) : 0;
              return (
                <button key={pet.id} onClick={() => onSelectPet(pet.id)} className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                    {pet.avatarUrl ? (
                      <img src={pet.avatarUrl} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-lg">
                        {petAvatars[pet.type]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-800">{pet.name}</span>
                      <span className="text-xs text-gray-400">{todayLogs.length}/{types.length}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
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
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Calendar size={16} /> Upcoming Vet Visits</h3>
          <div className="space-y-2">
            {upcomingVets.map((v: any) => {
              const pet = data.pets.find((p: Pet) => p.id === v.petId);
              return (
                <div key={v.id} className="flex items-center gap-3 p-2 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl">
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                    {pet?.avatarUrl ? (
                      <img src={pet.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-sm">
                        {pet ? petAvatars[pet.type] : "🐾"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-800">{pet?.name} — {v.reason}</div>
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
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Pill size={16} /> Active Medications</h3>
          <div className="space-y-2">
            {activeMeds.map((m: any) => {
              const pet = data.pets.find((p: Pet) => p.id === m.petId);
              return (
                <div key={m.id} className="flex items-center gap-3 p-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                    {pet?.avatarUrl ? (
                      <img src={pet.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-sm">
                        {pet ? petAvatars[pet.type] : "🐾"}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-800">{pet?.name} — {m.name}</div>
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

  // Household member state
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [activeMember, setActiveMember] = useState<HouseholdMember | null>(null);
  const [membersLoaded, setMembersLoaded] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  // App settings state
  const [appName, setAppName] = useState("PetCare");
  const [appLogo, setAppLogo] = useState<string | null>(null);
  const [showAppSettings, setShowAppSettings] = useState(false);
  const [editAppName, setEditAppName] = useState("PetCare");
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([
      api.household.list(),
      api.settings.get(),
    ]).then(([m, s]) => {
      setMembers(m);
      if (s.appName) { setAppName(s.appName); setEditAppName(s.appName); }
      if (s.appLogo) setAppLogo(s.appLogo);
      setMembersLoaded(true);
    }).catch(() => setMembersLoaded(true));
  }, []);

  const refreshMembers = async () => {
    const m = await api.household.list();
    setMembers(m);
  };

  const saveAppName = async () => {
    if (editAppName.trim()) {
      await api.settings.set("appName", editAppName.trim());
      setAppName(editAppName.trim());
    }
  };

  const handleLogoUpload = async (file: File) => {
    const url = await resizeImage(file, 200);
    await api.settings.set("appLogo", url);
    setAppLogo(url);
  };

  const removeLogo = async () => {
    await api.settings.set("appLogo", "");
    setAppLogo(null);
  };

  const selectedPet = data.pets.find((p: Pet) => p.id === selectedPetId);

  const savePet = async (form: any) => {
    try {
      if (editingPet?.id) {
        await api.pets.update({ ...form, id: editingPet.id });
      } else {
        await api.pets.create(form);
      }
      setShowAddPet(false);
      setEditingPet(null);
      reload();
    } catch (e) {
      alert("Failed to save pet. Please try again.");
      console.error("Save pet error:", e);
    }
  };

  const selectPet = (id: string) => {
    setSelectedPetId(id);
    setView("detail");
  };

  if (loading || !membersLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">🐾</div>
          <p className="text-sm font-medium text-gray-500">Loading PetCare...</p>
        </div>
      </div>
    );
  }

  // First visit: no members exist
  if (members.length === 0 || showSetup) {
    return (
      <HouseholdSetup onDone={async () => {
        await refreshMembers();
        setShowSetup(false);
      }} />
    );
  }

  // Return visit: pick a member
  if (!activeMember) {
    return (
      <MemberPicker
        members={members}
        onSelect={setActiveMember}
        onManage={() => setShowSetup(true)}
        appName={appName}
        appLogo={appLogo}
      />
    );
  }

  const nav = [
    { id: "home" as const, label: "Home", icon: <Heart size={20} /> },
    { id: "pets" as const, label: "Pets", icon: <PawPrint size={20} /> },
  ];

  return (
    <MemberContext.Provider value={{ member: activeMember }}>
      <div className="min-h-screen">
        {/* App Settings Modal */}
        <Modal open={showAppSettings} onClose={() => setShowAppSettings(false)} title="Customize App">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">App Logo</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md flex-shrink-0">
                  {appLogo ? (
                    <img src={appLogo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <PawPrint size={24} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Button size="sm" variant="secondary" onClick={() => logoInputRef.current?.click()}>
                    <Camera size={14} /> {appLogo ? "Change" : "Upload"} Logo
                  </Button>
                  {appLogo && (
                    <button onClick={removeLogo} className="text-xs text-red-400 hover:text-red-600">Remove logo</button>
                  )}
                </div>
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) await handleLogoUpload(f);
                    e.target.value = "";
                  }} />
              </div>
            </div>
            <div>
              <Input label="App Name" value={editAppName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditAppName(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") { saveAppName(); setShowAppSettings(false); } }}
              />
            </div>
            <Button onClick={() => { saveAppName(); setShowAppSettings(false); }} className="w-full">
              <Save size={16} /> Save
            </Button>
          </div>
        </Modal>

        {/* Top Bar */}
        <div className="bg-white/80 backdrop-blur-md border-b border-indigo-50 px-5 py-3 sticky top-0 z-40">
          <div className="max-w-lg mx-auto flex items-center justify-between">
            <button onClick={() => setShowAppSettings(true)} className="flex items-center gap-2.5 hover:opacity-80 transition">
              <div className="w-9 h-9 rounded-xl overflow-hidden shadow-md shadow-indigo-200/50 flex-shrink-0">
                {appLogo ? (
                  <img src={appLogo} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <PawPrint size={18} className="text-white" />
                  </div>
                )}
              </div>
              <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">{appName}</h1>
            </button>
            <div className="flex items-center gap-2">
              <button onClick={() => setActiveMember(null)}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition">
                <MemberAvatar member={activeMember} size="sm" />
                <span className="hidden sm:inline">{activeMember.name}</span>
              </button>
              <Button size="sm" onClick={() => { setEditingPet(null); setShowAddPet(true); }}>
                <Plus size={16} /> Add Pet
              </Button>
            </div>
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
              <h2 className="text-lg font-extrabold text-gray-900 mb-4 tracking-tight">My Pets</h2>
              {data.pets.length === 0 ? (
                <EmptyState
                  icon="🐾"
                  title="No pets yet"
                  description="Add your first pet to start tracking their care."
                  action={<Button onClick={() => { setEditingPet(null); setShowAddPet(true); }}><Plus size={16} /> Add Pet</Button>}
                />
              ) : (
                <div className="space-y-3">
                  {data.pets.map((pet: Pet) => {
                    const age = calcAge(pet.birthDate);
                    return (
                      <Card key={pet.id} className="p-4" onClick={() => selectPet(pet.id)}>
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
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900">{pet.name}</h3>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {pet.breed && <Badge className="bg-indigo-50 text-indigo-600">{pet.breed}</Badge>}
                              {age && <Badge className="bg-amber-50 text-amber-600">{age}</Badge>}
                              {pet.weight && <Badge className="bg-emerald-50 text-emerald-600">{pet.weight} lbs</Badge>}
                              {pet.gender && <Badge className="bg-purple-50 text-purple-600">{pet.gender}</Badge>}
                            </div>
                          </div>
                          <ChevronRight size={20} className="text-indigo-200" />
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <Dashboard data={data} onSelectPet={selectPet} />
          )}
        </div>

        {/* Bottom Nav */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-indigo-50">
          <div className="max-w-lg mx-auto flex">
            {nav.map((item) => (
              <button
                key={item.id}
                onClick={() => { setView(item.id); setSelectedPetId(null); }}
                className={`flex-1 flex flex-col items-center gap-1 py-3 transition ${
                  view === item.id || (item.id === "home" && view === "detail")
                    ? "text-indigo-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {item.icon}
                <span className="text-xs font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </MemberContext.Provider>
  );
}
