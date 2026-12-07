import { NextRequest, NextResponse } from "next/server";
import { Client } from "@gradio/client";

export const maxDuration = 60;

const GRADIO_TARGET =
  process.env.PROOFR_GRADIO_URL || "harshsinghdev11/proofr";

const ALLOWED_TONES = new Set(["concise", "warm", "technical"]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const profileId = String(body.profileId ?? "").trim();
    const founderId = String(body.founderId ?? "").trim();
    const rawTone = String(body.tone ?? "concise").trim().toLowerCase();
    const tone = ALLOWED_TONES.has(rawTone) ? rawTone : "concise";
    const customNote = String(body.customNote ?? "");
    const senderName = String(body.senderName ?? "");

    if (!profileId || !founderId) {
      return NextResponse.json(
        { error: "profileId and founderId are required." },
        { status: 400 }
      );
    }

    const token = process.env.HF_TOKEN?.trim() || undefined;
    const client = await Client.connect(
      GRADIO_TARGET,
      token ? { token: token as `hf_${string}` } : undefined
    );

    const result = await client.predict("/draft_email", {
      profile_id: profileId,
      founder_id: founderId,
      tone,
      custom_note: customNote,
      sender_name: senderName,
    });

    const payload = Array.isArray(result.data)
      ? (result.data[0] as Record<string, unknown> | null)
      : null;

    if (!payload || typeof payload !== "object") {
      return NextResponse.json(
        { error: "Unexpected response format from Proofr /draft_email." },
        { status: 502 }
      );
    }

    if (typeof payload.error === "string" && payload.error) {
      return NextResponse.json(payload, { status: 400 });
    }

    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to draft email";
    const isColdStartOrQueueError =
      /timeout|timed out|503|504|queue|space|fetch failed|gpu/i.test(message);

    return NextResponse.json(
      {
        error: isColdStartOrQueueError
          ? `Proofr GPU backend is waking up or busy (ZeroGPU cold starts take 15-30s). Please retry. Details: ${message}`
          : message,
      },
      { status: isColdStartOrQueueError ? 503 : 500 }
    );
  }
}
