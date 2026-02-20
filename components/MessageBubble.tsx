"use client";

import { cn } from "@/lib/utils";

export type ChatRole = "user" | "assistant" | "refusal";

export interface MessageBubbleProps {
  role: ChatRole;
  content: string;
  timestamp?: string;
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  const isUser = role === "user";
  const isRefusal = role === "refusal";

  const containerClass = cn(
    "w-full flex mb-2",
    isUser ? "justify-end" : "justify-start"
  );

  const bubbleClass = cn(
    "max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-sm whitespace-pre-wrap",
    isUser &&
      "bg-slate-900 text-white rounded-br-none",
    !isUser && !isRefusal && "bg-assistant text-slate-900 rounded-bl-none",
    isRefusal && "bg-refusal text-red-900 border border-red-200 rounded-bl-none"
  );

  const metaClass = cn(
    "mt-1 text-[10px] text-slate-500",
    isUser ? "text-right" : "text-left"
  );

  const displayTime =
    timestamp ?? new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={containerClass}>
      <div>
        <div className={bubbleClass}>{content}</div>
        <div className={metaClass}>{displayTime}</div>
      </div>
    </div>
  );
}

