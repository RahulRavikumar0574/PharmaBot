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

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" }
    });

    const payload = messages.map((msg) => ({
      id: msg.id,
      role:
        msg.role === "USER"
          ? "user"
          : msg.role === "ASSISTANT"
          ? "assistant"
          : "refusal",
      content: msg.content,
      createdAt: msg.createdAt
    }));

    return NextResponse.json({ messages: payload });
  } catch (error) {
    console.error("[/api/messages] Error fetching messages", error);
    return NextResponse.json(
      { error: "Failed to load messages" },
      { status: 500 }
    );
  }
}

