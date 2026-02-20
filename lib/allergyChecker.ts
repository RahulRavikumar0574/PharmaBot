/**
 * Naive allergy checker that looks for medication names mentioned
 * in the allergy list text.
 *
 * Returns a warning string if a potential conflict is found, otherwise null.
 */
export function checkAllergiesInResponse(
  responseText: string,
  allergiesText?: string | null
): string | null {
  if (!allergiesText) return null;

  const responseLower = responseText.toLowerCase();
  const allergiesLower = allergiesText.toLowerCase();

  // Split on commas or semicolons for simple tokenisation
  const allergyTokens = allergiesLower
    .split(/[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of allergyTokens) {
    if (token.length < 3) continue;
    if (responseLower.includes(token)) {
      return `Warning: This answer mentions "${token}", which appears in the allergy list. Please discuss this with a doctor or pharmacist before using any medication.`;
    }
  }

  return null;
}

