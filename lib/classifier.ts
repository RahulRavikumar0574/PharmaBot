export type ClassificationLabel =
  | "MEDICATION"
  | "DOSAGE"
  | "SIDE_EFFECT"
  | "DRUG_INTERACTION"
  | "SYMPTOM_GUIDANCE"
  | "NON_MEDICAL";

export function classifyMessage(input: string): ClassificationLabel {
  const text = input.toLowerCase();

  // Obvious non-medical topics that should be refused
  const nonMedicalKeywords = [
    "weather",
    "movie",
    "movies",
    "film",
    "music",
    "song",
    "songs",
    "game",
    "games",
    "sports",
    "news",
    "stock",
    "stocks",
    "finance",
    "programming",
    "code",
    "coding",
    "developer",
    "politics",
    "election",
    "president"
  ];

  if (nonMedicalKeywords.some((kw) => text.includes(kw))) {
    return "NON_MEDICAL";
  }

  if (
    text.includes("dosage") ||
    text.includes("dose") ||
    text.includes("how much") ||
    text.includes("mg") ||
    text.includes("milligram")
  ) {
    return "DOSAGE";
  }

  if (
    text.includes("side effect") ||
    text.includes("side-effect") ||
    text.includes("adverse effect") ||
    text.includes("reaction")
  ) {
    return "SIDE_EFFECT";
  }

  if (
    text.includes("interaction") ||
    text.includes("interact") ||
    text.includes("mix with")
  ) {
    return "DRUG_INTERACTION";
  }

  if (
    text.includes("medication") ||
    text.includes("medicine") ||
    text.includes("drug") ||
    text.includes("pill") ||
    text.includes("tablet")
  ) {
    return "MEDICATION";
  }

  if (
    text.includes("symptom") ||
    text.includes("tired") ||
    text.includes("tiring") ||
    text.includes("fatigue") ||
    text.includes("fatigued") ||
    text.includes("weak") ||
    text.includes("weakness") ||
    text.includes("dizzy") ||
    text.includes("dizziness") ||
    text.includes("nausea") ||
    text.includes("nauseous") ||
    text.includes("vomit") ||
    text.includes("vomiting") ||
    text.includes("short of breath") ||
    text.includes("shortness of breath") ||
    text.includes("breathless") ||
    text.includes("lightheaded") ||
    text.includes("cough") ||
    text.includes("cold") ||
    text.includes("fever") ||
    text.includes("pain") ||
    text.includes("headache")
  ) {
    return "SYMPTOM_GUIDANCE";
  }

  // Default: treat as symptom guidance so the LLM can still
  // provide a cautious, pharmacy-focused answer.
  return "SYMPTOM_GUIDANCE";
}

