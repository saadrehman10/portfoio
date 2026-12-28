import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { normalizePortfolio, readPortfolio, writePortfolio } from "@/lib/portfolio";
import { revalidatePublicSite } from "@/lib/revalidate-public-site";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await readPortfolio());
}

export async function PUT(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    const saved = await writePortfolio(normalizePortfolio(body));
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json(
      { error: "Save failed. On Vercel, commit data/portfolio.json or use persistent storage." },
      { status: 503 },
    );
  }
}
