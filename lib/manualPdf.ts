import type { ManualProfile } from "./types";

function sanitizePdfText(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfLiteral(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLine(text: string, maxChars = 84): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Build a minimal, standards-compliant PDF 1.4 file from structured manual facts
 * so both CV upload and Build Profile / Edit Facts flow through `/api/match`.
 */
export function buildPdfFromManualProfile(
  profile: ManualProfile,
  fileName = "proofr-profile.pdf"
): File {
  const lines: Array<{ text: string; size: number; spaceAfter: number }> = [];

  const displayName = sanitizePdfText(profile.fullName || "") || "Candidate Profile";
  lines.push({ text: displayName, size: 16, spaceAfter: 10 });

  if (profile.education.length > 0) {
    lines.push({ text: "Education:", size: 12, spaceAfter: 4 });
    for (const item of profile.education) {
      for (const wrapped of wrapLine(item)) {
        lines.push({ text: wrapped, size: 10.5, spaceAfter: 3 });
      }
    }
    lines.push({ text: "", size: 10, spaceAfter: 6 });
  }

  if (profile.companies.length > 0) {
    lines.push({ text: "Experience:", size: 12, spaceAfter: 4 });
    for (const item of profile.companies) {
      for (const wrapped of wrapLine(item)) {
        lines.push({ text: wrapped, size: 10.5, spaceAfter: 3 });
      }
    }
    lines.push({ text: "", size: 10, spaceAfter: 6 });
  }

  if (profile.skills.length > 0) {
    lines.push({ text: "Skills:", size: 12, spaceAfter: 4 });
    for (const wrapped of wrapLine(profile.skills.join(", "))) {
      lines.push({ text: wrapped, size: 10.5, spaceAfter: 3 });
    }
    lines.push({ text: "", size: 10, spaceAfter: 6 });
  }

  if (profile.interests.length > 0) {
    lines.push({ text: "Interests:", size: 12, spaceAfter: 4 });
    for (const wrapped of wrapLine(profile.interests.join(", "))) {
      lines.push({ text: wrapped, size: 10.5, spaceAfter: 3 });
    }
  }

  // Render lines onto a US Letter page (612 x 792 pt)
  const ops: string[] = ["BT", "/F1 11 Tf"];
  let y = 744;
  for (const line of lines) {
    if (y < 48) break;
    if (line.text) {
      ops.push(`/F1 ${line.size} Tf`);
      ops.push(`1 0 0 1 54 ${y} Tm`);
      ops.push(`(${escapePdfLiteral(line.text)}) Tj`);
    }
    y -= line.size + line.spaceAfter;
  }
  ops.push("ET");

  const streamContent = ops.join("\n");
  const encoder = new TextEncoder();
  const streamByteLen = encoder.encode(streamContent).length;

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    `5 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const bytes = encoder.encode(pdf);
  return new File([bytes], fileName, { type: "application/pdf" });
}
