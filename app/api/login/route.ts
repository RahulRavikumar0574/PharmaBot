import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type LoginRequestBody = {
  email?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginRequestBody;
    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get("user-agent") ?? undefined;
    const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
    const ipAddress = forwardedFor.split(",")[0]?.trim() || undefined;

    await prisma.loginEvent.create({
      data: {
        email,
        ipAddress,
        userAgent
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[/api/login] Error recording login", error);
    return NextResponse.json(
      { error: "Failed to record login event." },
      { status: 500 }
    );
  }
}

