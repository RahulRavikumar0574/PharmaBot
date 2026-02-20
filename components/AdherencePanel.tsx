"use client";

import { useEffect, useState } from "react";
import { simulateAdherence, AdherenceResult } from "@/lib/adherenceSimulator";

interface AdherencePanelProps {
  userId?: string;
}

type MedicationEntry = {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
};

type MedicationWithAdherence = MedicationEntry & {
  adherence: AdherenceResult;
};

export function AdherencePanel({ userId }: AdherencePanelProps) {
  const [items, setItems] = useState<MedicationWithAdherence[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!userId) {
        setItems([]);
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
          }[];
        };
        const meds = data.medications ?? [];
        const withAdherence: MedicationWithAdherence[] = meds.map((m) => ({
          ...m,
          adherence: simulateAdherence(m.frequency || "")
        }));
        setItems(withAdherence);
      } catch (error) {
        console.error("Error loading adherence data", error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [userId]);

  return (
    <section className="mt-4 border-t border-slate-200 pt-3 pb-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Adherence simulation
      </h3>
      {loading && (
        <p className="mt-2 text-[11px] text-slate-500">
          Estimating adherence...
        </p>
      )}
      {!loading && items.length === 0 && (
        <p className="mt-2 text-[11px] text-slate-500">
          Add medications to see adherence estimates.
        </p>
      )}
      {!loading && items.length > 0 && (
        <div className="mt-2 space-y-2 text-xs">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 shadow-sm"
            >
              <p className="text-[11px] font-semibold text-slate-800">
                {item.medicationName}
              </p>
              <p className="text-[11px] text-slate-600">
                {item.dosage} • {item.frequency || "frequency not set"}
              </p>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-slate-600">
                  Adherence score:{" "}
                  <span className="font-semibold">
                    {item.adherence.adherencePercentage}%
                  </span>
                </span>
                <span className="text-slate-600">
                  Missed doses this week:{" "}
                  <span className="font-semibold">
                    {item.adherence.missedDosesPerWeek}
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-2 text-[10px] text-slate-400">
        These estimates are illustrative only and do not reflect actual patient
        behavior. Always confirm adherence directly with the patient.
      </p>
    </section>
  );
}

