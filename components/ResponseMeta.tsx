"use client";

import { cn } from "@/lib/utils";

export interface ResponseMetaProps {
  classification: string;
  safetyPassed: boolean;
  interactionDetected: boolean;
  allergyDetected: boolean;
  timestamp?: string;
}

export function ResponseMeta({
  classification,
  safetyPassed,
  interactionDetected,
  allergyDetected,
  timestamp
}: ResponseMetaProps) {
  const displayTime = timestamp
    ? new Date(timestamp).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    : null;

  return (
    <div className="mt-1 rounded-md border border-slate-200 bg-slate-50/50 px-2 py-1.5 text-[10px] text-slate-600">
      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
        <div>
          <span className="font-medium text-slate-500">Classification: </span>
          <span className="text-slate-700">{classification}</span>
        </div>
        <div>
          <span className="font-medium text-slate-500">Safety: </span>
          <span
            className={cn(
              safetyPassed ? "text-green-700" : "text-red-700",
              "font-medium"
            )}
          >
            {safetyPassed ? "Passed" : "Failed"}
          </span>
        </div>
        <div>
          <span className="font-medium text-slate-500">Interactions: </span>
          <span
            className={cn(
              interactionDetected ? "text-amber-700" : "text-slate-600"
            )}
          >
            {interactionDetected ? "Detected" : "None"}
          </span>
        </div>
        <div>
          <span className="font-medium text-slate-500">Allergies: </span>
          <span
            className={cn(
              allergyDetected ? "text-amber-700" : "text-slate-600"
            )}
          >
            {allergyDetected ? "Detected" : "None"}
          </span>
        </div>
      </div>
      {displayTime && (
        <div className="mt-1 border-t border-slate-200 pt-1 text-[9px] text-slate-400">
          {displayTime}
        </div>
      )}
    </div>
  );
}
