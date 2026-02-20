"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageBubble, type ChatRole } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { MedicationScanner } from "./MedicationScanner";
import { MedicationInfoCard } from "./MedicationInfoCard";
import { ResponseMeta } from "./ResponseMeta";
import { AuditPanel } from "./AuditPanel";
import type { MedicationDetection } from "@/lib/ocrService";

type ChatMessage = {
  role: ChatRole;
  content: string;
  timestamp?: string;
  metadata?: {
    classification: string;
    safetyPassed: boolean;
    interactionDetected: boolean;
    allergyDetected: boolean;
  };
};

type ApiChatResponse = {
  conversationId: string;
  userId?: string;
  reply: string;
  classification: string;
  refusal: boolean;
  interactionWarning?: string | null;
  otcAdvice?: string | null;
  error?: string;
  metadata?: {
    classification: string;
    safetyPassed: boolean;
    interactionDetected: boolean;
    allergyDetected: boolean;
  };
};

interface ChatWindowProps {
  conversationId?: string;
  userId?: string;
  onConversationChange?: (conversationId?: string) => void;
  onUserChange?: (userId?: string) => void;
  onNewChat?: () => void;
}

export function ChatWindow({
  conversationId,
  userId,
  onConversationChange,
  onUserChange,
  onNewChat
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello, I’m your virtual pharmacist assistant. I can help with medication safety, side effects, and simple pharmacy questions.\n\nPlease remember this chat is for education only and not a substitute for professional medical advice.",
      timestamp: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [lastScanResult, setLastScanResult] =
    useState<MedicationDetection | null>(null);
  const [auditPanelOpen, setAuditPanelOpen] = useState(false);

  const router = useRouter();

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Load message history when a conversation is selected
  useEffect(() => {
    const loadHistory = async () => {
      if (!conversationId) {
        // New conversation: reset to greeting
        setMessages([
          {
            role: "assistant",
            content:
              "Hello, I’m your virtual pharmacist assistant. I can help with medication safety, side effects, and simple pharmacy questions.\n\nPlease remember this chat is for education only and not a substitute for professional medical advice.",
            timestamp: new Date().toISOString()
          }
        ]);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `/api/messages?conversationId=${encodeURIComponent(conversationId)}`
        );
        if (!res.ok) {
          throw new Error("Failed to load messages");
        }
        const data = (await res.json()) as {
          messages?: {
            id: string;
            role: ChatRole;
            content: string;
            createdAt: string;
          }[];
        };
        const history =
          data.messages?.map((m) => ({
            role: m.role,
            content: m.content,
            timestamp: m.createdAt
          })) ?? [];
        setMessages(history);
      } catch (err) {
        console.error("Error loading conversation history", err);
      } finally {
        setLoading(false);
      }
    };

    void loadHistory();
  }, [conversationId]);

  const autoLogMedication = async (
    baseText: string,
    explicitName?: string,
    explicitDosage?: string
  ) => {
    if (!userId) return;

    let medicationName = explicitName ?? "";
    let dosage = explicitDosage ?? "";

    if (!medicationName || !dosage) {
      const text = baseText.toLowerCase();

      if (text.includes("detected medication")) {
        const lines = baseText.split("\n");
        const detectedLine = lines.find((l) =>
          l.toLowerCase().includes("detected medication")
        );
        if (detectedLine) {
          const parts = detectedLine.split(":");
          if (parts[1]) {
            const namePart = parts[1].trim();
            const firstComma = namePart.indexOf(",");
            medicationName =
              firstComma >= 0 ? namePart.slice(0, firstComma).trim() : namePart;
          }
        }
        const dosageLine =
          lines.find((l) =>
            l.toLowerCase().includes("typical dosage")
          ) ?? baseText;
        const dosageMatch = dosageLine.match(/(\d+ ?(mg|mcg|g|ml))/i);
        if (dosageMatch) {
          dosage = dosageMatch[1];
        }
      } else {
        const dosageMatch = baseText.match(/(\d+ ?(mg|mcg|g|ml))/i);
        if (dosageMatch) {
          dosage = dosageMatch[1];
        }
        medicationName = "Medication discussed";
      }
    }

    if (!medicationName || !dosage) return;

    try {
      await fetch("/api/medications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId,
          medicationName,
          dosage,
          frequency: "unspecified",
          startDate: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error("Error auto-logging medication", error);
    }
  };

  const handleSend = async (text: string) => {
    const timestamp = new Date().toISOString();

    // 1. Add user message locally
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text, timestamp }
    ]);
    setLoading(true);

    try {
      // 2. POST to /api/chat
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          conversationId,
          userId
        })
      });

      if (!res.ok) {
        const errorPayload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errorPayload.error || "Request failed");
      }

      const data = (await res.json()) as ApiChatResponse;

      // 3. Append assistant / refusal response
      const role: ChatRole = data.refusal ? "refusal" : "assistant";

      const extraNotes: string[] = [];
      if (data.interactionWarning) {
        extraNotes.push(`\n\nSafety note: ${data.interactionWarning}`);
      }
      if (data.otcAdvice) {
        extraNotes.push(`\n\nOTC guidance: ${data.otcAdvice}`);
      }

      const assistantMessage: ChatMessage = {
        role,
        content: data.reply + extraNotes.join(""),
        timestamp: new Date().toISOString(),
        metadata: data.metadata
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Auto-log medication when assistant response includes medication / dosage guidance
      if (
        assistantMessage.content.toLowerCase().includes("detected medication") ||
        assistantMessage.content.toLowerCase().includes("mg")
      ) {
        void autoLogMedication(assistantMessage.content);
      }

      // 4. Store returned conversationId and userId via callbacks
      onConversationChange?.(data.conversationId);
      if (data.userId) {
        onUserChange?.(data.userId);
      }
    } catch (error) {
      console.error("Error sending message", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong while contacting the virtual pharmacist. Please try again in a moment.",
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChatClick = () => {
    onNewChat?.();
    setLastScanResult(null);
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("pharmbox-auth");
    }
    onNewChat?.();
    setLastScanResult(null);
    router.push("/login");
  };

  const handleScanResult = (result: MedicationDetection) => {
    setLastScanResult(result);

    const content =
      `Detected medication: ${result.medicationName}\n` +
      `Typical dosage: ${result.dosage}\n` +
      `Check interactions before use.`;

    const assistantContent =
      `Detected medication: ${result.medicationName}\n` +
      `Typical dosage: ${result.dosage}\n` +
      `Check interactions before use.`;

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: assistantContent,
        timestamp: new Date().toISOString()
      }
    ]);

    void autoLogMedication(assistantContent, result.medicationName, result.dosage);
  };

  return (
    <section className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            Virtual Pharmacist
          </h1>
          <p className="text-xs text-slate-500">
            Ask medication and pharmacy-related questions in simple language.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {conversationId && (
            <button
              type="button"
              onClick={() => setAuditPanelOpen(true)}
              className="text-xs text-slate-600 hover:text-slate-900 hover:underline"
            >
              View Clinical Log
            </button>
          )}
          <button
            type="button"
            onClick={handleNewChatClick}
            className="text-xs text-teal-700 hover:underline"
          >
            Start new chat
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs text-slate-500 hover:text-slate-900 hover:underline"
          >
            Log out
          </button>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-amber-50 px-6 py-2 text-xs text-amber-800">
        For educational purposes only. Not medical advice. Always consult a
        licensed healthcare professional for personal medical decisions.
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 chat-gradient-bg">
        <div className="mx-auto max-w-2xl">
          {lastScanResult && (
            <MedicationInfoCard
              medicationName={lastScanResult.medicationName}
              dosage={lastScanResult.dosage}
            />
          )}

          {messages.map((msg, index) => (
            <div key={index}>
              <MessageBubble
                role={msg.role}
                content={msg.content}
                timestamp={
                  msg.timestamp
                    ? new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                    : undefined
                }
              />
              {msg.metadata &&
                (msg.role === "assistant" || msg.role === "refusal") && (
                  <div className="mb-2 ml-0">
                    <ResponseMeta
                      classification={msg.metadata.classification}
                      safetyPassed={msg.metadata.safetyPassed}
                      interactionDetected={msg.metadata.interactionDetected}
                      allergyDetected={msg.metadata.allergyDetected}
                      timestamp={msg.timestamp}
                    />
                  </div>
                )}
            </div>
          ))}

          {loading && (
            <div className="mt-2 text-left text-xs text-slate-500">
              Pharmacist is typing…
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <MedicationScanner onResult={handleScanResult} />
          <ChatInput onSend={handleSend} disabled={loading} />
        </div>
      </div>

      <AuditPanel
        conversationId={conversationId}
        isOpen={auditPanelOpen}
        onClose={() => setAuditPanelOpen(false)}
      />
    </section>
  );
}

