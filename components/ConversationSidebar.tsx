"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ReactNode, useEffect, useState } from "react";

interface ConversationSidebarProps {
  activeConversationId?: string;
  onSelectConversation?: (conversationId: string) => void;
  onNewChat?: () => void;
}

interface ConversationItemProps {
  title: string;
  subtitle?: string;
  active?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
}

interface ConversationSummary {
  conversationId: string;
  createdAt: string;
  lastMessagePreview: string | null;
}

function ConversationItem({
  title,
  subtitle,
  active,
  icon,
  onClick
}: ConversationItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-md border border-transparent px-3 py-2 text-left text-sm transition-colors",
        active
          ? "bg-white shadow-sm border-slate-200"
          : "hover:bg-slate-100 text-slate-700"
      )}
    >
      <div className="flex items-center gap-2">
        {icon}
        <div className="flex flex-col">
          <span className="font-medium">{title}</span>
          {subtitle && (
            <span className="text-[11px] text-slate-500">{subtitle}</span>
          )}
        </div>
      </div>
    </button>
  );
}

function SidebarSkeleton() {
  return (
    <div className="space-y-2 px-3 pb-4">
      <p className="px-1 text-[11px] font-medium uppercase tracking-wide text-slate-500">
        Recent
      </p>
      {[0, 1, 2].map((key) => (
        <div
          key={key}
          className="h-10 w-full animate-pulse rounded-md bg-slate-200"
        />
      ))}
    </div>
  );
}

export function ConversationSidebar({
  activeConversationId,
  onSelectConversation,
  onNewChat
}: ConversationSidebarProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchConversations = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/conversations");
        if (!res.ok) {
          throw new Error("Failed to load conversations");
        }
        const data = (await res.json()) as {
          conversations?: ConversationSummary[];
        };
        if (!isMounted) return;
        setConversations(data.conversations ?? []);
      } catch (err) {
        console.error("Error loading conversations", err);
        if (!isMounted) return;
        setError("Could not load conversations");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchConversations();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-slate-50/80 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-xs font-semibold text-white">
            Rx
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-900">
              Virtual Pharmacist
            </span>
            <span className="text-[11px] text-slate-500">
              Pharmacy assistant chatbot
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3">
        <Button
          variant="subtle"
          size="sm"
          className="w-full justify-center"
          onClick={onNewChat}
        >
          New Chat
        </Button>
      </div>

      {loading ? (
        <SidebarSkeleton />
      ) : (
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-2">
          <p className="px-1 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Recent
          </p>
          {error && (
            <p className="px-1 text-[11px] text-red-500">{error}</p>
          )}
          {!error && conversations.length === 0 && (
            <p className="px-1 text-[11px] text-slate-500">
              No conversations yet
            </p>
          )}
          {conversations.map((conv) => {
            const created = new Date(conv.createdAt);
            const title =
              conv.lastMessagePreview?.slice(0, 40) ||
              `Conversation started ${created.toLocaleDateString()}`;
            const subtitle = created.toLocaleString();

            return (
              <ConversationItem
                key={conv.conversationId}
                title={title}
                subtitle={subtitle}
                active={conv.conversationId === activeConversationId}
                onClick={() =>
                  onSelectConversation?.(conv.conversationId)
                }
              />
            );
          })}
        </div>
      )}

      <div className="border-t border-slate-200 px-4 py-3">
        <p className="text-[11px] text-slate-500">
          This tool is for educational purposes and does not replace a licensed
          healthcare professional.
        </p>
      </div>
    </aside>
  );
}

