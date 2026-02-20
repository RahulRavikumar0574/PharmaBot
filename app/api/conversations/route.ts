import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const conversations = await prisma.conversation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    });

    const payload = conversations.map((conv) => ({
      conversationId: conv.id,
      createdAt: conv.createdAt,
      lastMessagePreview: conv.messages[0]?.content
        ? conv.messages[0].content.slice(0, 160)
        : null
    }));

    return NextResponse.json({ conversations: payload });
  } catch (error) {
    console.error("[/api/conversations] Error fetching conversations", error);
    return NextResponse.json(
      { error: "Failed to load conversations" },
      { status: 500 }
    );
  }
}

