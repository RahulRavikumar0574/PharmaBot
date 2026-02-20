"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { MedicationDetection } from "@/lib/ocrService";

interface MedicationScannerProps {
  onResult?: (result: MedicationDetection) => void;
}

export function MedicationScanner({ onResult }: MedicationScannerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setError(null);
  };

  const handleVerify = async () => {
    if (!file) {
      setError("Please select a medication label image first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/verify-medication", {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "Verification failed");
      }

      const data = (await res.json()) as MedicationDetection;
      onResult?.(data);
    } catch (err) {
      console.error("Error verifying medication", err);
      setError("Could not verify medication from this image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
      <p className="mb-2 font-medium text-slate-800">
        Verify medication from label (optional)
      </p>
      <div className="flex items-center gap-2">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="block w-full cursor-pointer text-[11px] text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-teal-700"
        />
        <Button
          type="button"
          size="sm"
          variant="subtle"
          onClick={handleVerify}
          disabled={loading || !file}
        >
          {loading ? "Verifying..." : "Verify Medication"}
        </Button>
      </div>

      {previewUrl && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-12 w-12 overflow-hidden rounded-md border border-slate-200 bg-white">
            <img
              src={previewUrl}
              alt="Medication label preview"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Make sure the medication name and strength are clearly visible on
            the label.
          </p>
        </div>
      )}

      {error && (
        <p className="mt-1 text-[11px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

