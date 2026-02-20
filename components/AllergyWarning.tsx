"use client";

import { cn } from "@/lib/utils";

interface AllergyWarningProps {
  warning?: string | null;
}

export function AllergyWarning({ warning }: AllergyWarningProps) {
  if (!warning) return null;

  return (
    <div
      className={cn(
        "mb-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 shadow-sm"
      )}
    >
      {warning}
    </div>
  );
}

