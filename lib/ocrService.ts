export type MedicationDetection = {
  medicationName: string;
  dosage: string;
};

export async function extractMedicationFromImage(
  image: Blob
): Promise<MedicationDetection> {
  const apiKey = process.env.OCRSPACE_API_KEY;

  if (!apiKey) {
    throw new Error("OCRSPACE_API_KEY is not configured");
  }

  const formData = new FormData();
  formData.append("language", "eng");
  formData.append("isOverlayRequired", "false");
  formData.append("scale", "true");
  formData.append("OCREngine", "2");
  formData.append("file", image as any, "medication-label.png");

  const response = await fetch("https://api.ocr.space/parse/image", {
    method: "POST",
    headers: {
      apikey: apiKey
    },
    body: formData
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "Unknown error");
    throw new Error(
      `OCR API error (${response.status}): ${text.slice(0, 300)}`
    );
  }

  const data = (await response.json()) as {
    ParsedResults?: { ParsedText?: string }[];
  };

  const parsedText = data.ParsedResults?.[0]?.ParsedText ?? "";
  const cleaned = parsedText.replace(/\r/g, "");

  if (!cleaned.trim()) {
    throw new Error("No text could be extracted from the image.");
  }

  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const dosageMatch = cleaned.match(/(\d+\s?(mg|mcg|g|ml))/i);
  const dosage = dosageMatch?.[1] ?? "Unknown dose";

  let medicationName = "Medication";

  if (dosageMatch) {
    const dosageText = dosageMatch[0].toLowerCase();
    const lineWithDosage = lines.find((line) =>
      line.toLowerCase().includes(dosageText)
    );
    if (lineWithDosage) {
      medicationName = lineWithDosage
        .replace(dosageMatch[0], "")
        .replace(/\s+/g, " ")
        .trim();
    }
  }

  if (!medicationName || medicationName.length < 2) {
    medicationName = lines[0] ?? medicationName;
  }

  return {
    medicationName,
    dosage
  };
}

