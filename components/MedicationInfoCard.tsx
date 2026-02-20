"use client";

interface MedicationInfoCardProps {
  medicationName: string;
  dosage: string;
}

export function MedicationInfoCard({
  medicationName,
  dosage
}: MedicationInfoCardProps) {
  return (
    <div className="mb-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Medication scan result
      </p>
      <div className="mt-1 space-y-1 text-slate-800">
        <p>
          <span className="font-medium">Detected medication: </span>
          {medicationName}
        </p>
        <p>
          <span className="font-medium">Typical dosage: </span>
          {dosage}
        </p>
        <p className="text-[11px] text-slate-500">
          Check interactions before use.
        </p>
      </div>
      <p className="mt-2 text-[10px] italic text-slate-500">
        AI label reading — verify with pharmacist
      </p>
    </div>
  );
}

