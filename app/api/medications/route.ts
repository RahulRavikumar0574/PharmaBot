import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type MedicationLogPayload = {
  userId?: string;
  medicationName?: string;
  dosage?: string;
  frequency?: string;
  startDate?: string;
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    const logs = await prisma.medicationLog.findMany({
      where: { userId },
      orderBy: { startDate: "asc" }
    });

    return NextResponse.json({
      medications: logs.map((log) => ({
        id: log.id,
        medicationName: log.medicationName,
        dosage: log.dosage,
        frequency: log.frequency,
        startDate: log.startDate,
        createdAt: log.createdAt
      }))
    });
  } catch (error) {
    console.error("[/api/medications] GET error", error);
    return NextResponse.json(
      { error: "Failed to load medications" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MedicationLogPayload;
    const { userId, medicationName, dosage, frequency, startDate } = body;

    if (!userId || !medicationName || !dosage) {
      return NextResponse.json(
        {
          error:
            "userId, medicationName, and dosage are required to create a medication log."
        },
        { status: 400 }
      );
    }

    const created = await prisma.medicationLog.create({
      data: {
        userId,
        medicationName,
        dosage,
        frequency: frequency ?? "unspecified",
        startDate: startDate ? new Date(startDate) : new Date()
      }
    });

    return NextResponse.json(
      {
        id: created.id,
        medicationName: created.medicationName,
        dosage: created.dosage,
        frequency: created.frequency,
        startDate: created.startDate,
        createdAt: created.createdAt
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[/api/medications] POST error", error);
    return NextResponse.json(
      { error: "Failed to store medication entry" },
      { status: 500 }
    );
  }
}

