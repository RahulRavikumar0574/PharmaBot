import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json(
        { error: "conversationId is required" },
        { status: 400 }
      );
    }

    // Fetch all messages for this conversation, ordered chronologically
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      include: {
        botResponseLog: true
      }
    });

    // Pair user messages with their corresponding assistant/refusal responses
    const entries: Array<{
      userMessage: string;
      assistantResponse: string;
      classification: string;
      safetyPassed: boolean;
      createdAt: string;
    }> = [];

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (msg.role === "USER") {
        // Find the next assistant or refusal message
        const responseMsg = messages.find(
          (m, idx) =>
            idx > i &&
            (m.role === "ASSISTANT" || m.role === "REFUSAL") &&
            m.conversationId === msg.conversationId
        );

        if (responseMsg) {
          entries.push({
            userMessage: msg.content,
            assistantResponse: responseMsg.content,
            classification: responseMsg.classification || "UNKNOWN",
            safetyPassed: responseMsg.botResponseLog?.safetyPassed ?? false,
            createdAt: responseMsg.createdAt.toISOString()
          });
        }
      }
    }

    return NextResponse.json({ entries });
  } catch (error) {
    console.error("[/api/audit] Error fetching audit log", error);
    return NextResponse.json(
      { error: "Failed to load audit log" },
      { status: 500 }
    );
  }
}
