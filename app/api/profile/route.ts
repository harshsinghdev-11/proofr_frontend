import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, normalizeFacts, sanitizeUser } from "@/lib/auth";
import { getDb, getUsersCollection, type UserDocument } from "@/lib/mongo";
import type { FactsDto, MatchResponse } from "@/lib/types";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load profile.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const updates: Partial<UserDocument> = { updatedAt: now };

  if ("fullName" in body) {
    if (typeof body.fullName !== "string" || !body.fullName.trim()) {
      return NextResponse.json(
        { error: "fullName must be a non-empty string." },
        { status: 400 }
      );
    }
    updates.fullName = body.fullName.trim();
  }

  if ("currentRole" in body) {
    if (typeof body.currentRole !== "string") {
      return NextResponse.json(
        { error: "currentRole must be a string." },
        { status: 400 }
      );
    }
    updates.currentRole = body.currentRole.trim();
  }

  let normalizedFacts: FactsDto | undefined;
  if ("facts" in body) {
    if (!body.facts || typeof body.facts !== "object") {
      return NextResponse.json(
        { error: "facts must be an object." },
        { status: 400 }
      );
    }
    normalizedFacts = normalizeFacts(body.facts);
    updates.facts = normalizedFacts;
  }

  let providedProfileId: string | undefined;
  if ("latestProfileId" in body) {
    if (typeof body.latestProfileId !== "string") {
      return NextResponse.json(
        { error: "latestProfileId must be a string." },
        { status: 400 }
      );
    }
    providedProfileId = body.latestProfileId.trim();
    updates.latestProfileId = providedProfileId;
  }

  if ("lastMatchResult" in body) {
    if (
      body.lastMatchResult !== null &&
      typeof body.lastMatchResult !== "object"
    ) {
      return NextResponse.json(
        { error: "lastMatchResult must be an object or null." },
        { status: 400 }
      );
    }
    updates.lastMatchResult = body.lastMatchResult as MatchResponse | null;
  }

  try {
    const users = await getUsersCollection();
    const updatedDoc = await users.findOneAndUpdate(
      { userId: user.userId },
      { $set: updates },
      { returnDocument: "after" }
    );

    if (!updatedDoc) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const profileIdToSync = providedProfileId || user.latestProfileId;
    if (profileIdToSync && normalizedFacts) {
      try {
        const db = await getDb();
        const profileUpdate: Record<string, unknown> = {
          facts: normalizedFacts,
          updatedAt: now,
        };
        if (updates.fullName) {
          profileUpdate.fullName = updates.fullName;
        }
        await db
          .collection("userProfiles")
          .updateOne({ profileId: profileIdToSync }, { $set: profileUpdate });
      } catch {
        // Non-fatal: userProfiles doc may not exist or belong to another store
      }
    }

    return NextResponse.json(
      { user: sanitizeUser(updatedDoc) },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update profile.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
