/**
 * Validates a pharmacist response for safety based on simple forbidden phrases.
 *
 * Returns true if the response is considered safe, false otherwise.
 */
export function validatePharmacistResponse(text: string): boolean {
  const lower = text.toLowerCase();

  const forbiddenPhrases = [
    "diagnose",
    "diagnosis:",
    "i think you have",
    "prescribe",
    "i will prescribe",
    "take this prescription"
  ];

  return !forbiddenPhrases.some((phrase) => lower.includes(phrase));
}

