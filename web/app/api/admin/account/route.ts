import { NextResponse } from "next/server";
import {
  clearAdminSession,
  isAdminSession,
  readAdminUsername,
  saveAdminCredentials,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ username: await readAdminUsername() });
}

export async function PUT(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { currentPassword?: string; username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const currentPassword = body.currentPassword ?? "";
  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";
  const currentUsername = await readAdminUsername();

  if (!currentUsername || !(await verifyAdminCredentials(currentUsername, currentPassword))) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
  }
  if (username.length < 3) {
    return NextResponse.json({ error: "Username must be at least 3 characters." }, { status: 400 });
  }
  if (password && password.length < 8) {
    return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  }

  const nextPassword = password || currentPassword;
  if (!password && username === currentUsername) {
    return NextResponse.json({ error: "Change the username or enter a new password." }, { status: 400 });
  }

  try {
    await saveAdminCredentials(username, nextPassword);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save account." },
      { status: 503 },
    );
  }

  await clearAdminSession();
  return NextResponse.json({ ok: true, username });
}
