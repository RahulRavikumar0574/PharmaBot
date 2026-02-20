"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface PatientProfilePanelProps {
  userId?: string;
}

type ProfileFormState = {
  age: string;
  weight: string;
  conditions: string;
  allergies: string;
  currentMedications: string;
};

export function PatientProfilePanel({ userId }: PatientProfilePanelProps) {
  const [form, setForm] = useState<ProfileFormState>({
    age: "",
    weight: "",
    conditions: "",
    allergies: "",
    currentMedications: ""
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      if (!userId) {
        setForm({
          age: "",
          weight: "",
          conditions: "",
          allergies: "",
          currentMedications: ""
        });
        return;
      }

      setLoading(true);
      setStatus(null);
      try {
        const res = await fetch(`/api/profile?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) {
          throw new Error("Failed to load profile");
        }
        const data = (await res.json()) as {
          profile: {
            age?: number | null;
            weight?: number | null;
            conditions?: string | null;
            allergies?: string | null;
            currentMedications?: string | null;
          } | null;
        };
        if (data.profile) {
          setForm({
            age: data.profile.age?.toString() ?? "",
            weight: data.profile.weight?.toString() ?? "",
            conditions: data.profile.conditions ?? "",
            allergies: data.profile.allergies ?? "",
            currentMedications: data.profile.currentMedications ?? ""
          });
        } else {
          setForm({
            age: "",
            weight: "",
            conditions: "",
            allergies: "",
            currentMedications: ""
          });
        }
      } catch (err) {
        console.error("Error loading patient profile", err);
        setStatus("Could not load profile");
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, [userId]);

  const handleChange =
    (field: keyof ProfileFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setStatus("Start a chat first so a user can be created.");
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const payload = {
        userId,
        age: form.age ? Number(form.age) : null,
        weight: form.weight ? Number(form.weight) : null,
        conditions: form.conditions || null,
        allergies: form.allergies || null,
        currentMedications: form.currentMedications || null
      };

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Failed to save profile");
      }

      setStatus("Profile saved.");
    } catch (err) {
      console.error("Error saving patient profile", err);
      setStatus("Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-md border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3 rounded-t-md">
        <h2 className="text-sm font-semibold text-slate-900">
          Patient context
        </h2>
        <p className="text-[11px] text-slate-500">
          Optional information to help the virtual pharmacist tailor safety
          guidance.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 px-4 py-4 text-sm"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="patient-age"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Age
            </label>
            <input
              id="patient-age"
              type="number"
              min={0}
              className="w-full rounded-md border border-slate-200 px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              value={form.age}
              onChange={handleChange("age")}
              disabled={loading}
            />
          </div>
          <div>
            <label
              htmlFor="patient-weight"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Weight (kg)
            </label>
            <input
              id="patient-weight"
              type="number"
              min={0}
              step="0.1"
              className="w-full rounded-md border border-slate-200 px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              value={form.weight}
              onChange={handleChange("weight")}
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="patient-allergies"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Allergies
          </label>
          <textarea
            id="patient-allergies"
            rows={2}
            placeholder="e.g., penicillin, peanuts"
            className="w-full resize-none rounded-md border border-slate-200 px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
            value={form.allergies}
            onChange={handleChange("allergies")}
            disabled={loading}
          />
        </div>

        <div>
          <label
            htmlFor="patient-conditions"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Medical conditions
          </label>
          <textarea
            id="patient-conditions"
            rows={2}
            placeholder="e.g., asthma, diabetes"
            className="w-full resize-none rounded-md border border-slate-200 px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
            value={form.conditions}
            onChange={handleChange("conditions")}
            disabled={loading}
          />
        </div>

        <div>
          <label
            htmlFor="patient-current-meds"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Current medications
          </label>
          <textarea
            id="patient-current-meds"
            rows={3}
            placeholder="e.g., metformin 500mg, lisinopril 10mg"
            className="w-full resize-none rounded-md border border-slate-200 px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
            value={form.currentMedications}
            onChange={handleChange("currentMedications")}
            disabled={loading}
          />
        </div>

        <div className="pt-2">
          <Button type="submit" size="sm" disabled={saving || loading}>
            {saving ? "Saving..." : "Save profile"}
          </Button>
          {status && (
            <p className="mt-2 text-[11px] text-slate-500">{status}</p>
          )}
        </div>
      </form>
    </section>
  );
}

