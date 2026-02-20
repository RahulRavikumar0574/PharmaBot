import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { classifyMessage } from "@/lib/classifier";
import { getRefusalMessage } from "@/lib/refusal";
import { checkDrugInteractions } from "@/lib/drugInteractionChecker";
import { getOtcAdvice } from "@/lib/otcAdvisor";
import { generatePharmacistResponse } from "@/lib/chatService";
import { validatePharmacistResponse } from "@/lib/responseValidator";
import { checkAllergiesInResponse } from "@/lib/allergyChecker";
import { MessageClassification, MessageRole } from "@prisma/client";

type ChatRequestBody = {
  message?: string;
  conversationId?: string;
  userId?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const userMessage = body.message?.trim();

    if (!userMessage) {
      return NextResponse.json(
        { error: "Missing 'message' in request body." },
        { status: 400 }
      );
    }

    // 1. Ensure user and conversation
    let userId = body.userId;
    if (!userId) {
      const user = await prisma.user.create({
        data: {}
      });
      userId = user.id;
    }

    let conversationId = body.conversationId;
    if (conversationId) {
      const existing = await prisma.conversation.findUnique({
        where: { id: conversationId }
      });
      if (!existing) {
        conversationId = undefined;
      }
    }

    let conversation =
      conversationId &&
      (await prisma.conversation.findUnique({
        where: { id: conversationId }
      }));

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          userId
        }
      });
      conversationId = conversation.id;
    }

    // 2. Store user message (without classification yet)
    const userMessageRecord = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: MessageRole.USER,
        content: userMessage
      }
    });

    // 3. Run classifier
    const classification = classifyMessage(userMessage);

    await prisma.message.update({
      where: { id: userMessageRecord.id },
      data: {
        classification: classification as MessageClassification
      }
    });

    // Common response decorations
    let interactionWarning: string | null = null;
    let otcAdvice: string | null = null;

    if (classification === "NON_MEDICAL") {
      // 4. Refusal path: store refusal message and return
      const refusalText = getRefusalMessage();

      const refusalMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: MessageRole.REFUSAL,
          content: refusalText,
          classification: MessageClassification.NON_MEDICAL
        }
      });

      await prisma.botResponseLog.create({
        data: {
          messageId: refusalMessage.id,
          safetyPassed: false
        }
      });

      return NextResponse.json({
        conversationId: conversation.id,
        userId,
        reply: refusalText,
        classification,
        refusal: true,
        interactionWarning: null,
        otcAdvice: null,
        metadata: {
          classification,
          safetyPassed: false,
          interactionDetected: false,
          allergyDetected: false
        }
      });
    }

    // 5. Medical path:
    interactionWarning = checkDrugInteractions(userMessage);
    otcAdvice = getOtcAdvice(userMessage);

    // Build an augmented message for the LLM so it can incorporate safety notes.
    const llmInputParts = [
      "User question:",
      userMessage,
      "",
      interactionWarning
        ? `Internal safety note (do not ignore): ${interactionWarning}`
        : "",
      otcAdvice
        ? `Internal OTC guidance note (optional to include): ${otcAdvice}`
        : ""
    ].filter(Boolean);

    const llmInput = llmInputParts.join("\n");

    const assistantTextRaw = await generatePharmacistResponse(
      llmInput,
      userId
    );

    // 6. Validate response safety and adjust if needed
    const isSafe = validatePharmacistResponse(assistantTextRaw);

    let finalText = isSafe ? assistantTextRaw : getRefusalMessage();

    // Allergy post-check: if profile has allergies and response mentions them, append a warning
    let allergyWarning: string | null = null;
    let allergyDetected = false;
    if (userId) {
      const profile = await prisma.patientProfile.findUnique({
        where: { userId }
      });
      if (profile?.allergies) {
        allergyWarning = checkAllergiesInResponse(
          assistantTextRaw,
          profile.allergies
        );
        if (allergyWarning) {
          allergyDetected = true;
          finalText = `${finalText}\n\n${allergyWarning}`;
        }
      }
    }
    const finalRole = isSafe ? MessageRole.ASSISTANT : MessageRole.REFUSAL;
    const finalClassification = isSafe
      ? (classification as MessageClassification)
      : MessageClassification.NON_MEDICAL;

    const assistantMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: finalRole,
        content: finalText,
        classification: finalClassification
      }
    });

    // 7. Store BotResponseLog
    await prisma.botResponseLog.create({
      data: {
        messageId: assistantMessage.id,
        safetyPassed: isSafe
      }
    });

    // 8. Return JSON response
    return NextResponse.json({
      conversationId: conversation.id,
      userId,
      reply: finalText,
      classification,
      refusal: !isSafe,
      interactionWarning,
      otcAdvice,
      metadata: {
        classification,
        safetyPassed: isSafe,
        interactionDetected: !!interactionWarning,
        allergyDetected
      }
    });
  } catch (error) {
    console.error("[/api/chat] Error handling request", error);

    return NextResponse.json(
      {
        error: "Internal server error. Please try again later.",
        refusal: true
      },
      { status: 500 }
    );
  }
}

