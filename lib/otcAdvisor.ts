/**
 * Very simple OTC guidance based on symptoms mentioned in free text.
 *
 * This does NOT diagnose. It only suggests general over-the-counter categories
 * that people commonly discuss with pharmacists.
 */
export function getOtcAdvice(message: string): string | null {
  const text = message.toLowerCase();

  if (text.includes("headache")) {
    return (
      "For occasional mild headache, people often use paracetamol (acetaminophen) following the package directions. " +
      "Always check for liver problems, other medications, and speak with a pharmacist or doctor if headaches are frequent or severe."
    );
  }

  if (text.includes("cold") || text.includes("runny nose") || text.includes("sneezing")) {
    return (
      "For common cold symptoms like runny nose and sneezing, over-the-counter antihistamines or combination cold remedies are sometimes used. " +
      "Check labels carefully, avoid duplicate ingredients, and ask a pharmacist to help choose a product that fits your health conditions."
    );
  }

  if (text.includes("fever") || text.includes("high temperature")) {
    return (
      "For fever, acetaminophen (paracetamol) is commonly used at the recommended dose on the label. " +
      "Seek medical care urgently for very high fever, fever in young children, or fever with worrying symptoms (like chest pain, trouble breathing, confusion)."
    );
  }

  return null;
}

