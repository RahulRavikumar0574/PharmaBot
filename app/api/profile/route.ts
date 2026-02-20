import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ProfilePayload = {
  age?: number | null;
  weight?: number | null;
  conditions?: string | null;
  allergies?: string | null;
  currentMedications?: string | null;
  userId?: string;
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

    const profile = await prisma.patientProfile.findUnique({
      where: { userId }
    });

    if (!profile) {
      return NextResponse.json({ profile: null });
    }

    const payload: ProfilePayload = {
      userId: profile.userId,
      age: profile.age,
      weight: profile.weight,
      conditions: profile.conditions,
      allergies: profile.allergies,
      currentMedications: profile.currentMedications
    };

    return NextResponse.json({ profile: payload });
  } catch (error) {
    console.error("[/api/profile] GET error", error);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProfilePayload;
    const { userId, age, weight, conditions, allergies, currentMedications } =
      body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.patientProfile.findUnique({
      where: { userId }
    });

    const data = {
      age: age ?? null,
      weight: weight ?? null,
      conditions: conditions ?? null,
      allergies: allergies ?? null,
      currentMedications: currentMedications ?? null,
      userId
    };

    const profile = existing
      ? await prisma.patientProfile.update({
          where: { userId },
          data
        })
      : await prisma.patientProfile.create({ data });

    const payload: ProfilePayload = {
      userId: profile.userId,
      age: profile.age,
      weight: profile.weight,
      conditions: profile.conditions,
      allergies: profile.allergies,
      currentMedications: profile.currentMedications
    };

    return NextResponse.json({ profile: payload });
  } catch (error) {
    console.error("[/api/profile] POST error", error);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 }
    );
  }
}

