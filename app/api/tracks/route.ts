import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { Filter } from "mongodb";
import { getCurrentUser } from "@/lib/auth";
import { getTracksCollection } from "@/lib/mongo";
import type { EmailTrack, TrackChannel, TrackStatus } from "@/lib/types";

const VALID_STATUSES: readonly TrackStatus[] = [
  "sent",
  "replied",
  "interview",
  "archived",
];

const VALID_CHANNELS: readonly TrackChannel[] = [
  "gmail",
  "mailto",
  "copy",
  "manual",
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: NextRequest) {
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

  const { searchParams } = req.nextUrl;
  const statusParam = (searchParams.get("status") ?? "").trim();
  const qParam = (searchParams.get("q") ?? "").trim();

  const filter: Filter<EmailTrack> = { userId: user.userId };

  if (statusParam && statusParam !== "all") {
    if (!VALID_STATUSES.includes(statusParam as TrackStatus)) {
      return NextResponse.json(
        { error: "Invalid status filter." },
        { status: 400 }
      );
    }
    filter.status = statusParam as TrackStatus;
  }

  if (qParam) {
    const regex = new RegExp(escapeRegex(qParam), "i");
    filter.$or = [
      { founderName: regex },
      { companyName: regex },
      { toEmail: regex },
      { subject: regex },
      { sector: regex },
      { founderRole: regex },
    ];
  }

  try {
    const collection = await getTracksCollection();
    const tracks = await collection
      .find(filter, { projection: { _id: 0 } })
      .sort({ sentAt: -1 })
      .toArray();

    return NextResponse.json({ tracks }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch email tracks.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

  const founderId =
    typeof body.founderId === "string" ? body.founderId.trim() : "";
  const founderName =
    typeof body.founderName === "string" ? body.founderName.trim() : "";
  const companyName =
    typeof body.companyName === "string" ? body.companyName.trim() : "";
  const toEmail = typeof body.toEmail === "string" ? body.toEmail.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const emailBody = typeof body.body === "string" ? body.body.trim() : "";
  const channel = typeof body.channel === "string" ? body.channel.trim() : "";

  if (
    !founderId ||
    !founderName ||
    !companyName ||
    !toEmail ||
    !subject ||
    !emailBody ||
    !channel
  ) {
    return NextResponse.json(
      {
        error:
          "founderId, founderName, companyName, toEmail, subject, body, and channel are required.",
      },
      { status: 400 }
    );
  }

  if (!VALID_CHANNELS.includes(channel as TrackChannel)) {
    return NextResponse.json(
      { error: "Invalid channel. Must be gmail, mailto, copy, or manual." },
      { status: 400 }
    );
  }

  const profileId =
    typeof body.profileId === "string" && body.profileId.trim()
      ? body.profileId.trim()
      : user.latestProfileId || "";
  const founderRole =
    typeof body.founderRole === "string" ? body.founderRole.trim() : "";
  const sector = typeof body.sector === "string" ? body.sector.trim() : "";

  const now = new Date().toISOString();
  const track: EmailTrack = {
    trackId: `trk_${crypto.randomUUID()}`,
    userId: user.userId,
    profileId,
    founderId,
    founderName,
    founderRole,
    companyName,
    sector,
    toEmail,
    subject,
    body: emailBody,
    channel: channel as TrackChannel,
    status: "sent",
    sentAt: now,
    updatedAt: now,
  };

  try {
    const collection = await getTracksCollection();
    await collection.insertOne({ ...track });
    return NextResponse.json({ track }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save email track.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
