/**
 * Simple rule-based interaction warnings based on hard-coded examples.
 *
 * Currently detects:
 * - ibuprofen + aspirin
 * - paracetamol + alcohol
 *
 * Returns a human-readable warning string or null if no interaction detected.
 */
export function checkDrugInteractions(message: string): string | null {
  const text = message.toLowerCase();

  const hasIbuprofen = text.includes("ibuprofen");
  const hasAspirin = text.includes("aspirin");
  const hasParacetamol =
    text.includes("paracetamol") || text.includes("acetaminophen");
  const hasAlcohol =
    text.includes("alcohol") || text.includes("drinking") || text.includes("beer") || text.includes("wine");

  if (hasIbuprofen && hasAspirin) {
    return (
      "Caution: Using ibuprofen together with aspirin can increase the risk of stomach irritation and bleeding. " +
      "This combination should only be used under the guidance of a healthcare professional."
    );
  }

  if (hasParacetamol && hasAlcohol) {
    return (
      "Caution: Paracetamol (acetaminophen) combined with regular or heavy alcohol use can increase the risk of liver damage. " +
      "Avoid exceeding the recommended dose and speak with a doctor or pharmacist about safe use."
    );
  }

  return null;
}

