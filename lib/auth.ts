import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getUsersCollection, type UserDocument } from "./mongo";
import type { AuthUser, FactsDto } from "./types";

export const EMPTY_FACTS: FactsDto = {
  education: [],
  companies: [],
  skills: [],
  interests: [],
  fullName: "",
  email: "",
  phone: "",
  location: "",
  links: [],
  summary: "",
  roles: [],
  projects: [],
  certifications: [],
  achievements: [],
  publications: [],
  languages: [],
  volunteering: [],
  otherSections: {},
};

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toOtherSections(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, string[]> = {};
  for (const [key, rawItems] of Object.entries(value as Record<string, unknown>)) {
    const cleanKey = key.trim();
    const items = toStringArray(rawItems);
    if (cleanKey && items.length > 0) {
      result[cleanKey] = items;
    }
  }
  return result;
}

export function normalizeFacts(input: unknown): FactsDto {
  if (!input || typeof input !== "object") {
    return { ...EMPTY_FACTS, otherSections: {} };
  }
  const obj = input as Record<string, unknown>;
  const asStr = (val: unknown) => (typeof val === "string" ? val.trim() : "");
  return {
    education: toStringArray(obj.education),
    companies: toStringArray(obj.companies),
    skills: toStringArray(obj.skills),
    interests: toStringArray(obj.interests),
    fullName: asStr(obj.fullName),
    email: asStr(obj.email),
    phone: asStr(obj.phone),
    location: asStr(obj.location),
    links: toStringArray(obj.links),
    summary: asStr(obj.summary),
    roles: toStringArray(obj.roles),
    projects: toStringArray(obj.projects),
    certifications: toStringArray(obj.certifications),
    achievements: toStringArray(obj.achievements),
    publications: toStringArray(obj.publications),
    languages: toStringArray(obj.languages),
    volunteering: toStringArray(obj.volunteering),
    otherSections: toOtherSections(obj.otherSections),
  };
}

export const SESSION_COOKIE_NAME = "proofr_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = {
  userId: string;
  email: string;
};

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable is required in production.");
  }
  return new TextEncoder().encode("proofr-dev-session-secret-not-for-prod");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(":");
    if (parts.length !== 2) return false;
    const [salt, hashHex] = parts;
    if (!salt || !hashHex) return false;

    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, "hex");
    if (derived.length !== expected.length) return false;

    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export async function signSessionToken(
  userId: string,
  email: string
): Promise<string> {
  return await new SignJWT({ sub: userId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });
    const userId = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    if (!userId || !email) return null;
    return { userId, email };
  } catch {
    return null;
  }
}

async function shouldUseSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  try {
    const h = await headers();
    const proto = h.get("x-forwarded-proto") || "";
    const origin = h.get("origin") || "";
    return proto === "https" || origin.startsWith("https://");
  } catch {
    return false;
  }
}

export async function setSessionCookie(
  userId: string,
  email: string
): Promise<void> {
  const token = await signSessionToken(userId, email);
  const cookieStore = await cookies();
  const secure = await shouldUseSecureCookie();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const secure = await shouldUseSecureCookie();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure,
  });
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function sanitizeUser(
  doc: UserDocument & { _id?: unknown }
): AuthUser {
  return {
    userId: doc.userId,
    email: doc.email,
    fullName: doc.fullName,
    currentRole: doc.currentRole,
    latestProfileId: doc.latestProfileId,
    facts: doc.facts,
    lastMatchResult: doc.lastMatchResult,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSessionPayload();
  if (!session) return null;

  const users = await getUsersCollection();
  const doc = await users.findOne({ userId: session.userId });
  if (!doc) return null;

  return sanitizeUser(doc);
}
