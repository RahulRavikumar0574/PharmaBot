"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AuditEntry {
  userMessage: string;
  assistantResponse: string;
  classification: string;
  safetyPassed: boolean;
  createdAt: string;
}

interface AuditPanelProps {
  conversationId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function AuditPanel({
  conversationId,
  isOpen,
  onClose
}: AuditPanelProps) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !conversationId) {
      setEntries([]);
      return;
    }

    const loadAudit = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/audit?conversationId=${encodeURIComponent(conversationId)}`
        );
        if (!res.ok) {
          throw new Error("Failed to load audit log");
        }
        const data = (await res.json()) as { entries?: AuditEntry[] };
        setEntries(data.entries ?? []);
      } catch (err) {
        console.error("Error loading audit log", err);
        setError("Could not load clinical log");
      } finally {
        setLoading(false);
      }
    };

    void loadAudit();
  }, [isOpen, conversationId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="flex-1 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="w-full max-w-2xl bg-white shadow-xl">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Clinical Decision Log
              </h2>
              <p className="text-xs text-slate-500">
                Traceability record for this conversation
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {loading && (
              <div className="py-8 text-center text-sm text-slate-500">
                Loading clinical log...
              </div>
            )}

            {error && (
              <div className="py-8 text-center text-sm text-red-600">
                {error}
              </div>
            )}

            {!loading && !error && entries.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500">
                No clinical log entries found for this conversation.
              </div>
            )}

            {!loading && !error && entries.length > 0 && (
              <div className="space-y-4">
                {entries.map((entry, index) => {
                  const date = new Date(entry.createdAt);
                  return (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                          Entry {index + 1}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {date.toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {/* User Message */}
                        <div>
                          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Patient Query
                          </p>
                          <p className="rounded-md bg-white px-3 py-2 text-sm text-slate-900">
                            {entry.userMessage}
                          </p>
                        </div>

                        {/* Assistant Response */}
                        <div>
                          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Pharmacist Response
                          </p>
                          <p className="rounded-md bg-blue-50 px-3 py-2 text-sm text-slate-900">
                            {entry.assistantResponse}
                          </p>
                        </div>

                        {/* Metadata */}
                        <div className="grid grid-cols-2 gap-2 rounded-md bg-white px-3 py-2">
                          <div>
                            <span className="text-[10px] font-medium text-slate-500">
                              Classification:{" "}
                            </span>
                            <span className="text-[10px] text-slate-700">
                              {entry.classification}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-medium text-slate-500">
                              Safety Validation:{" "}
                            </span>
                            <span
                              className={cn(
                                "text-[10px] font-medium",
                                entry.safetyPassed
                                  ? "text-green-700"
                                  : "text-red-700"
                              )}
                            >
                              {entry.safetyPassed ? "Passed" : "Failed"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
