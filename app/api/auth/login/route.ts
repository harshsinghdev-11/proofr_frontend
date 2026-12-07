import { NextRequest, NextResponse } from "next/server";
import { sanitizeUser, setSessionCookie, verifyPassword } from "@/lib/auth";
import { getUsersCollection } from "@/lib/mongo";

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

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  try {
    const users = await getUsersCollection();
    const doc = await users.findOne({ email });
    if (!doc || !verifyPassword(password, doc.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie(doc.userId, doc.email);
    return NextResponse.json({ user: sanitizeUser(doc) }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to log in.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
