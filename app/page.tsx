"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConversationSidebar } from "@/components/ConversationSidebar";
import { ChatWindow } from "@/components/ChatWindow";
import { PatientProfilePanel } from "@/components/PatientProfilePanel";
import { MedicationTimeline } from "@/components/MedicationTimeline";
import { AdherencePanel } from "@/components/AdherencePanel";

export default function HomePage() {
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [userId, setUserId] = useState<string | undefined>();

  useEffect(() => {
    // Simple client-side auth gate: if not "logged in", send to /login
    if (typeof window === "undefined") return;
    const isAuthed = window.localStorage.getItem("pharmbox-auth") === "1";
    if (!isAuthed) {
      router.replace("/login");
    }
  }, [router]);

  const handleNewChat = () => {
    setConversationId(undefined);
    setUserId(undefined);
  };

  return (
    <main className="flex min-h-screen bg-slate-100 text-slate-900">
      <ConversationSidebar
        activeConversationId={conversationId}
        onSelectConversation={(id) => setConversationId(id)}
        onNewChat={handleNewChat}
      />
      <div className="flex flex-1">
        <div className="flex-1">
          <ChatWindow
            conversationId={conversationId}
            userId={userId}
            onConversationChange={setConversationId}
            onUserChange={setUserId}
            onNewChat={handleNewChat}
          />
        </div>
        <aside className="flex w-80 flex-col gap-3 border-l border-slate-200 bg-white/80 px-3 py-3 overflow-y-auto">
          <PatientProfilePanel userId={userId} />
          <MedicationTimeline userId={userId} />
          <AdherencePanel userId={userId} />
        </aside>
      </div>
    </main>
  );
}

