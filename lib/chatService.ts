import { PHARMACIST_SYSTEM_PROMPT } from "./pharmacistPrompt";
import { prisma } from "./prisma";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function generatePharmacistResponse(
  message: string,
  userId?: string
): Promise<string> {
  const apiKey =
    process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY ?? "";

  if (!apiKey) {
    throw new Error("LLM API key is not configured");
  }

  let profileContext = "";

  if (userId) {
    const profile = await prisma.patientProfile.findUnique({
      where: { userId }
    });

    if (profile) {
      const parts: string[] = [];
      parts.push("Patient context:");
      if (profile.age != null) {
        parts.push(`Age: ${profile.age}`);
      }
      if (profile.weight != null) {
        parts.push(`Weight: ${profile.weight} kg`);
      }
      if (profile.allergies) {
        parts.push(`Allergies: ${profile.allergies}`);
      }
      if (profile.conditions) {
        parts.push(`Conditions: ${profile.conditions}`);
      }
      if (profile.currentMedications) {
        parts.push(`Current medications: ${profile.currentMedications}`);
      }

      profileContext = parts.join("\n");
    }
  }

  const systemPromptWithContext = profileContext
    ? `${PHARMACIST_SYSTEM_PROMPT}\n\n${profileContext}`
    : PHARMACIST_SYSTEM_PROMPT;

  const model =
    process.env.OPENAI_MODEL ??
    process.env.OPENROUTER_MODEL ??
    "mistralai/mistral-7b-instruct";

  const body = {
    model,
    messages: [
      {
        role: "system",
        content: systemPromptWithContext
      } as ChatMessage,
      {
        role: "user",
        content: message
      } as ChatMessage
    ],
    temperature: 0.3,
    max_tokens: 512
  };

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(
      `LLM API error (${response.status}): ${errorText.slice(0, 500)}`
    );
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content =
    data.choices?.[0]?.message?.content?.trim() ??
    "I’m sorry, I couldn’t generate a response right now.";

  return content;
}

