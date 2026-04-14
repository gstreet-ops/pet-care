"use client";

import { PawPrint, ArrowLeft, Check, Clock, Sparkles, Lock } from "lucide-react";
import Link from "next/link";

type Phase = {
  title: string;
  status: "done" | "current" | "next" | "future";
  items: { label: string; done: boolean }[];
};

const phases: Phase[] = [
  {
    title: "Foundation",
    status: "done",
    items: [
      { label: "Pet profiles with breed, age, weight tracking", done: true },
      { label: "Daily care checklist (walks, feeds, grooming)", done: true },
      { label: "Feeding log with time and amount tracking", done: true },
      { label: "Medication management with active/inactive toggle", done: true },
      { label: "Vet visit history with next appointment reminders", done: true },
      { label: "Weight tracking with bar chart visualization", done: true },
      { label: "Inline profile editing (diet, medical, personality)", done: true },
    ],
  },
  {
    title: "Photos & Identity",
    status: "done",
    items: [
      { label: "Pet profile photos (avatar)", done: true },
      { label: "Cover/banner photos for pet detail pages", done: true },
      { label: "Photo gallery with upload and captions", done: true },
      { label: "Client-side image resize before upload", done: true },
      { label: "Customizable app logo and name", done: true },
    ],
  },
  {
    title: "Household & People",
    status: "done",
    items: [
      { label: "Household member setup and picker", done: true },
      { label: "Member profile photos", done: true },
      { label: "\"Logged by\" tracking on care, feeding, and meds", done: true },
      { label: "Common medications dropdown (dog & cat specific)", done: true },
    ],
  },
  {
    title: "UI & Experience",
    status: "current",
    items: [
      { label: "Pet-centric home page with hero cards", done: true },
      { label: "Vibrant gradient design system", done: true },
      { label: "Inter font and polished typography", done: true },
      { label: "Mobile-first responsive layout", done: true },
      { label: "Gradient background and glassmorphic nav bars", done: true },
      { label: "Public roadmap page", done: true },
      { label: "Dark mode support", done: false },
      { label: "Onboarding walkthrough for new users", done: false },
    ],
  },
  {
    title: "Smart Features",
    status: "next",
    items: [
      { label: "Push notification reminders for meds and vet visits", done: false },
      { label: "Recurring medication schedules with auto-reminders", done: false },
      { label: "Pet age milestones and health tips", done: false },
      { label: "Activity streaks and care history heatmap", done: false },
      { label: "Export pet records as PDF for vet visits", done: false },
    ],
  },
  {
    title: "Social & Sharing",
    status: "future",
    items: [
      { label: "Share pet profiles with family and sitters", done: false },
      { label: "Pet sitter mode (limited access view)", done: false },
      { label: "Multiple household support", done: false },
      { label: "Community features and pet milestones sharing", done: false },
    ],
  },
];

const statusConfig = {
  done: { color: "from-emerald-500 to-teal-500", bg: "bg-emerald-50", text: "text-emerald-700", label: "Complete", icon: Check },
  current: { color: "from-indigo-500 to-purple-500", bg: "bg-indigo-50", text: "text-indigo-700", label: "In Progress", icon: Sparkles },
  next: { color: "from-amber-400 to-orange-400", bg: "bg-amber-50", text: "text-amber-700", label: "Up Next", icon: Clock },
  future: { color: "from-gray-300 to-gray-400", bg: "bg-gray-50", text: "text-gray-500", label: "Planned", icon: Lock },
};

export default function RoadmapPage() {
  const totalItems = phases.reduce((sum, p) => sum + p.items.length, 0);
  const doneItems = phases.reduce((sum, p) => sum + p.items.filter((i) => i.done).length, 0);
  const overallPct = Math.round((doneItems / totalItems) * 100);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-indigo-50 px-5 py-4 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-200/50">
              <PawPrint size={18} className="text-white" />
            </div>
            <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">Roadmap</h1>
          </div>
          <Link href="/" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition">
            <ArrowLeft size={14} /> Back to App
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 py-8 pb-16">
        {/* Overall progress */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Product Roadmap</h2>
          <p className="text-gray-500 mb-6">What we&apos;ve built and where we&apos;re headed</p>
          <div className="max-w-xs mx-auto">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-semibold text-gray-700">Overall Progress</span>
              <span className="font-bold text-indigo-600">{overallPct}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${overallPct}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-1.5">{doneItems} of {totalItems} features shipped</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-emerald-300 via-indigo-300 to-gray-200" />

          <div className="space-y-8">
            {phases.map((phase, i) => {
              const config = statusConfig[phase.status];
              const StatusIcon = config.icon;
              const phaseDone = phase.items.filter((item) => item.done).length;
              const phaseTotal = phase.items.length;

              return (
                <div key={i} className="relative pl-12">
                  {/* Timeline dot */}
                  <div className={`absolute left-0 top-1 w-10 h-10 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center shadow-md`}>
                    <StatusIcon size={18} className="text-white" />
                  </div>

                  {/* Phase card */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm shadow-indigo-50/50 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-50">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 text-lg">{phase.title}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
                          {config.label}
                        </span>
                      </div>
                      {phaseTotal > 0 && (
                        <div className="mt-2.5">
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r ${config.color} rounded-full transition-all`} style={{ width: `${Math.round((phaseDone / phaseTotal) * 100)}%` }} />
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{phaseDone}/{phaseTotal} complete</p>
                        </div>
                      )}
                    </div>
                    <div className="px-5 py-3">
                      <ul className="space-y-2">
                        {phase.items.map((item, j) => (
                          <li key={j} className="flex items-start gap-2.5">
                            {item.done ? (
                              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check size={12} className="text-emerald-600" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex-shrink-0 mt-0.5" />
                            )}
                            <span className={`text-sm ${item.done ? "text-gray-700" : "text-gray-400"}`}>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
