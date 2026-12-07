import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  hashPassword,
  normalizeFacts,
  sanitizeUser,
  setSessionCookie,
} from "@/lib/auth";
import { getUsersCollection, type UserDocument } from "@/lib/mongo";
import type { MatchResponse } from "@/lib/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!fullName) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  const currentRole =
    typeof body.currentRole === "string" ? body.currentRole.trim() : "";
  const latestProfileId =
    typeof body.latestProfileId === "string" ? body.latestProfileId.trim() : "";
  const facts = normalizeFacts(body.facts);
  const lastMatchResult =
    body.lastMatchResult && typeof body.lastMatchResult === "object"
      ? (body.lastMatchResult as MatchResponse)
      : null;

  try {
    const users = await getUsersCollection();
    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newUser: UserDocument = {
      userId: `usr_${crypto.randomUUID()}`,
      email,
      fullName,
      currentRole,
      latestProfileId,
      facts,
      lastMatchResult,
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    await users.insertOne({ ...newUser });
    await setSessionCookie(newUser.userId, newUser.email);

    return NextResponse.json({ user: sanitizeUser(newUser) }, { status: 201 });
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to create account.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
