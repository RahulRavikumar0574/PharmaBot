export type AdherenceResult = {
  adherencePercentage: number;
  missedDosesPerWeek: number;
};

/**
 * Very lightweight adherence simulation based on frequency description.
 *
 * This is purely illustrative and not clinical guidance.
 */
export function simulateAdherence(frequency: string): AdherenceResult {
  const text = frequency.toLowerCase();

  // Infer doses per day from simple keywords
  let dosesPerDay = 1;
  if (text.includes("twice") || text.includes("2x") || text.includes("bid")) {
    dosesPerDay = 2;
  } else if (
    text.includes("three") ||
    text.includes("3x") ||
    text.includes("tid")
  ) {
    dosesPerDay = 3;
  } else if (text.includes("four") || text.includes("4x") || text.includes("qid")) {
    dosesPerDay = 4;
  } else if (text.includes("weekly") || text.includes("once a week")) {
    dosesPerDay = 1 / 7;
  }

  // Simple heuristic: more daily doses → slightly lower adherence
  let adherence = 0.9; // default 90%
  if (dosesPerDay >= 2 && dosesPerDay < 3) {
    adherence = 0.85;
  } else if (dosesPerDay >= 3 && dosesPerDay < 4) {
    adherence = 0.8;
  } else if (dosesPerDay >= 4) {
    adherence = 0.75;
  } else if (dosesPerDay < 1) {
    adherence = 0.92;
  }

  const dosesPerWeek = dosesPerDay * 7;
  const missedDosesPerWeek = Math.round(dosesPerWeek * (1 - adherence));

  return {
    adherencePercentage: Math.round(adherence * 100),
    missedDosesPerWeek
  };
}

