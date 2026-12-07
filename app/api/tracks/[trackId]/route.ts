import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTracksCollection } from "@/lib/mongo";
import type { TrackStatus } from "@/lib/types";

const VALID_STATUSES: readonly TrackStatus[] = [
  "sent",
  "replied",
  "interview",
  "archived",
];

type RouteContext = {
  params: Promise<{ trackId: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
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

  const { trackId } = await context.params;
  if (!trackId) {
    return NextResponse.json(
      { error: "trackId is required." },
      { status: 400 }
    );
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

  const status = typeof body.status === "string" ? body.status.trim() : "";
  if (!VALID_STATUSES.includes(status as TrackStatus)) {
    return NextResponse.json(
      {
        error:
          "Invalid status. Must be sent, replied, interview, or archived.",
      },
      { status: 400 }
    );
  }

  try {
    const collection = await getTracksCollection();
    const updated = await collection.findOneAndUpdate(
      { trackId, userId: user.userId },
      {
        $set: {
          status: status as TrackStatus,
          updatedAt: new Date().toISOString(),
        },
      },
      {
        returnDocument: "after",
        projection: { _id: 0 },
      }
    );

    if (!updated) {
      return NextResponse.json({ error: "Track not found." }, { status: 404 });
    }

    return NextResponse.json({ track: updated }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update track.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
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

  const { trackId } = await context.params;
  if (!trackId) {
    return NextResponse.json(
      { error: "trackId is required." },
      { status: 400 }
    );
  }

  try {
    const collection = await getTracksCollection();
    const result = await collection.deleteOne({
      trackId,
      userId: user.userId,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Track not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete track.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
