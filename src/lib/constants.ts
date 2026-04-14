export const petAvatars: Record<string, string> = {
  dog: "🐕",
  cat: "🐱",
};

export const breedOptions: Record<string, string[]> = {
  dog: [
    "Mixed Breed", "Labrador Retriever", "German Shepherd", "Golden Retriever",
    "Bulldog", "Poodle", "Beagle", "Rottweiler", "Husky", "Dachshund",
    "Boxer", "Corgi", "Shih Tzu", "Chihuahua", "Other",
  ],
  cat: [
    "Domestic Shorthair", "Domestic Longhair", "Siamese", "Persian",
    "Maine Coon", "Ragdoll", "Bengal", "Abyssinian", "British Shorthair",
    "Sphynx", "Scottish Fold", "Russian Blue", "Other",
  ],
};

export const genderOptions = ["Male", "Female", "Unknown"];

export const foodTypeOptions = ["Dry Kibble", "Wet/Canned", "Raw", "Fresh/Cooked", "Mixed"];

export const vaccinationStatusOptions = ["Up to Date", "Overdue", "Partially Vaccinated", "Unknown"];

export const trainingStatusOptions = ["Fully Trained", "In Training", "Basic Commands", "Not Started"];

export const walkScheduleOptions = ["Once Daily", "Twice Daily", "Three Times Daily", "As Needed"];
export const walkDurationOptions = ["15 min", "30 min", "45 min", "1 hour", "1+ hour"];

export const temperamentOptions = [
  "Friendly", "Shy", "Energetic", "Calm", "Playful",
  "Independent", "Anxious", "Protective", "Gentle", "Stubborn",
];

export const careTypes: Record<string, { id: string; label: string; icon: string; color: string }[]> = {
  dog: [
    { id: "walk", label: "Walk", icon: "🦮", color: "bg-green-100 text-green-700" },
    { id: "feed_morning", label: "Morning Feed", icon: "🌅", color: "bg-amber-100 text-amber-700" },
    { id: "feed_evening", label: "Evening Feed", icon: "🌇", color: "bg-orange-100 text-orange-700" },
    { id: "groom", label: "Grooming", icon: "✂️", color: "bg-purple-100 text-purple-700" },
    { id: "play", label: "Playtime", icon: "🎾", color: "bg-blue-100 text-blue-700" },
    { id: "bath", label: "Bath", icon: "🛁", color: "bg-cyan-100 text-cyan-700" },
  ],
  cat: [
    { id: "feed_morning", label: "Morning Feed", icon: "🌅", color: "bg-amber-100 text-amber-700" },
    { id: "feed_evening", label: "Evening Feed", icon: "🌇", color: "bg-orange-100 text-orange-700" },
    { id: "litter", label: "Litter Box", icon: "🧹", color: "bg-gray-100 text-gray-700" },
    { id: "groom", label: "Grooming", icon: "✂️", color: "bg-purple-100 text-purple-700" },
    { id: "play", label: "Playtime", icon: "🧶", color: "bg-blue-100 text-blue-700" },
    { id: "scratch", label: "Nail Trim", icon: "✨", color: "bg-pink-100 text-pink-700" },
  ],
};
export function formatDate(d: string | null | undefined): string {
  if (!d) return "";
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

export function formatTime(t: string | null | undefined): string {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hour = parseInt(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${m} ${ampm}`;
}

export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function calcAge(birthDate: string | null | undefined): string | null {
  if (!birthDate) return null;
  const diff = Date.now() - new Date(birthDate + "T00:00:00").getTime();
  const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  const months = Math.floor(
    (diff % (365.25 * 24 * 60 * 60 * 1000)) / (30.44 * 24 * 60 * 60 * 1000)
  );
  return years > 0 ? `${years}y ${months}m` : `${months}m`;
}