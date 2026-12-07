import { NextRequest, NextResponse } from "next/server";
import { Client, handle_file } from "@gradio/client";
import { getCurrentUser, normalizeFacts } from "@/lib/auth";
import { getUsersCollection } from "@/lib/mongo";
import type { MatchResponse } from "@/lib/types";

export const maxDuration = 60; // Account for 15-30s ZeroGPU cold starts

const MAX_CV_BYTES = 10 * 1024 * 1024; // 10 MB
const GRADIO_TARGET =
  process.env.PROOFR_GRADIO_URL || "harshsinghdev11/proofr";

function parseBoolean(value: FormDataEntryValue | null, fallback: boolean): boolean {
  if (typeof value !== "string") return fallback;
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) return true;
  if (["false", "0", "no", "off"].includes(normalized)) return false;
  return fallback;
}

function parseNumber(
  value: FormDataEntryValue | null,
  fallback: number,
  min: number,
  max: number,
  integer = false
): number {
  if (typeof value !== "string" || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const clamped = Math.min(max, Math.max(min, parsed));
  return integer ? Math.round(clamped) : clamped;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") ?? formData.get("pdf_file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF CV file.", founders: [] },
        { status: 400 }
      );
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        { error: "Only PDF files (.pdf) are supported.", founders: [] },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded PDF file is empty.", founders: [] },
        { status: 400 }
      );
    }

    if (file.size > MAX_CV_BYTES) {
      return NextResponse.json(
        { error: "PDF exceeds the 10 MB size limit.", founders: [] },
        { status: 400 }
      );
    }

    const top_k = parseNumber(formData.get("top_k"), 10, 1, 50, true);
    const min_score = parseNumber(formData.get("min_score"), 0.0, 0.0, 1.0);
    const use_embedding = parseBoolean(formData.get("use_embedding"), true);
    const sectors = String(formData.get("sectors") ?? "").trim();
    const company_names = String(formData.get("company_names") ?? "").trim();

    const token = process.env.HF_TOKEN?.trim() || undefined;
    const client = await Client.connect(
      GRADIO_TARGET,
      token ? { token: token as `hf_${string}` } : undefined
    );

    const result = await client.predict("/match_cv", {
      pdf_file: handle_file(file),
      top_k,
      min_score,
      use_embedding,
      sectors,
      company_names,
    });

    // Gradio outputs: [json_output, summary_output]
    const payload = Array.isArray(result.data) ? result.data[0] : null;

    if (!payload || typeof payload !== "object") {
      return NextResponse.json(
        { error: "Unexpected response format from Proofr Space.", founders: [] },
        { status: 502 }
      );
    }

    if ("error" in payload && typeof payload.error === "string") {
      return NextResponse.json(
        { error: payload.error, founders: [] },
        { status: 422 }
      );
    }

    try {
      const user = await getCurrentUser();
      if (user) {
        const matchResult = payload as MatchResponse;
        const users = await getUsersCollection();
        await users.updateOne(
          { userId: user.userId },
          {
            $set: {
              ...(typeof matchResult.profileId === "string" &&
              matchResult.profileId
                ? { latestProfileId: matchResult.profileId }
                : {}),
              ...(matchResult.factsUsed &&
              typeof matchResult.factsUsed === "object"
                ? { facts: normalizeFacts(matchResult.factsUsed) }
                : {}),
              lastMatchResult: matchResult,
              updatedAt: new Date().toISOString(),
            },
          }
        );
      }
    } catch {
      // Non-fatal: unauthenticated users or DB errors must not break /api/match
    }

    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to match CV with Proofr.";
    const isColdStartOrQueueError =
      /timeout|timed out|503|504|queue|space|fetch failed|gpu/i.test(message);

    return NextResponse.json(
      {
        error: isColdStartOrQueueError
          ? `Proofr GPU backend is waking up or busy (ZeroGPU cold starts take 15-30s). Please retry. Details: ${message}`
          : message,
        founders: [],
      },
      { status: isColdStartOrQueueError ? 503 : 500 }
    );
  }
}
