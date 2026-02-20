import { NextResponse } from "next/server";
import { extractMedicationFromImage } from "@/lib/ocrService";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Image file is required under the 'image' field." },
        { status: 400 }
      );
    }

    const result = await extractMedicationFromImage(file);

    return NextResponse.json({
      medicationName: result.medicationName,
      dosage: result.dosage
    });
  } catch (error) {
    console.error("[/api/verify-medication] Error verifying medication", error);
    return NextResponse.json(
      { error: "Failed to verify medication" },
      { status: 500 }
    );
  }
}

