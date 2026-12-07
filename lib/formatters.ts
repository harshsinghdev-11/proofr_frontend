import type { FounderMatchDto } from "./types";

export type MatchSignalTier = {
  label: string;
  tone: "strong" | "good" | "related";
  barPercent: number;
};

/**
 * Translate raw backend finalScore (where 0.25-0.45 is a typical strong fact+embed match)
 * into a human-readable match strength tier and calibrated visual meter.
 */
export function getMatchSignal(founder: FounderMatchDto): MatchSignalTier {
  const totalOverlaps = Object.values(founder.overlapCounts).reduce(
    (sum, val) => sum + val,
    0
  );
  const score = founder.scores.final;

  if (score >= 0.45 || totalOverlaps >= 3) {
    return {
      label: "Strong match",
      tone: "strong",
      barPercent: Math.min(100, Math.max(76, Math.round(score * 125))),
    };
  }
  if (score >= 0.22 || totalOverlaps >= 1) {
    return {
      label: "Good match",
      tone: "good",
      barPercent: Math.min(82, Math.max(54, Math.round(score * 165))),
    };
  }
  return {
    label: "Related sector",
    tone: "related",
    barPercent: Math.min(55, Math.max(30, Math.round(score * 160))),
  };
}

export function cleanEvidenceText(raw: string): string {
  return raw.replace(/\s*\(founder:\s*[^)]+\)\s*$/i, "").trim();
}

export function isHttpUrl(url?: string): boolean {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Filter out internal backend debug warnings (e.g. per-founder embedding flags)
 * and convert user-actionable warnings into clear plain English.
 */
export function formatUserWarnings(warnings: string[]): string[] {
  const output: string[] = [];
  const seen = new Set<string>();

  for (const w of warnings) {
    if (w.startsWith("founder_missing_embedding:")) {
      continue;
    }
    let mapped: string | null = null;
    if (w === "extracted_text_is_empty" || w === "user_facts_empty") {
      mapped =
        "We could not read enough text from your PDF. Try a text-selectable PDF or enter your details manually.";
    } else if (w === "no_founders_after_preferences") {
      mapped =
        "No founders matched your sector or company filters. Try widening your preferences.";
    } else if (w === "education_section_empty" || w === "companies_section_empty" || w === "skills_section_empty") {
      continue;
    } else if (w === "user_embedding_missing" || w === "no_section_facts_found_using_light_scan") {
      continue;
    } else {
      mapped = w;
    }

    if (mapped && !seen.has(mapped)) {
      seen.add(mapped);
      output.push(mapped);
    }
  }
  return output;
}
