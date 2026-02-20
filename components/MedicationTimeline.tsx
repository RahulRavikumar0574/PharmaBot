"use client";

import { useEffect, useState } from "react";

interface MedicationTimelineProps {
  userId?: string;
}

type MedicationEntry = {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  startDate: string;
};

export function MedicationTimeline({ userId }: MedicationTimelineProps) {
  const [medications, setMedications] = useState<MedicationEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!userId) {
        setMedications([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `/api/medications?userId=${encodeURIComponent(userId)}`
        );
        if (!res.ok) {
          throw new Error("Failed to load medications");
        }
        const data = (await res.json()) as {
          medications?: {
            id: string;
            medicationName: string;
            dosage: string;
            frequency: string;
            startDate: string;
          }[];
        };
        setMedications(data.medications ?? []);
      } catch (error) {
        console.error("Error loading medication timeline", error);
        setMedications([]);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [userId]);

  return (
    <section className="mt-4 border-t border-slate-200 pt-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Medication timeline
      </h3>
      {loading && (
        <p className="mt-2 text-[11px] text-slate-500">
          Loading medication history...
        </p>
      )}
      {!loading && medications.length === 0 && (
        <p className="mt-2 text-[11px] text-slate-500">
          No logged medications yet. Scanned labels and selected guidance will
          appear here.
        </p>
      )}
      {!loading && medications.length > 0 && (
        <ol className="mt-2 space-y-3 border-l border-slate-200 pl-3 text-xs">
          {medications.map((med) => {
            const start = new Date(med.startDate);
            return (
              <li key={med.id} className="relative">
                <span className="absolute -left-1.5 top-1 h-2 w-2 rounded-full bg-teal-600" />
                <div className="ml-1 rounded-md bg-slate-50 px-2 py-1.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-800">
                    {med.medicationName}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {med.dosage} • {med.frequency || "frequency not set"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Started {start.toLocaleDateString()}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

