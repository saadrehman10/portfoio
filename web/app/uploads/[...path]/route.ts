import { serveR2Media } from "@/lib/r2-media";

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, context: RouteContext) {
  const { path } = await context.params;
  return serveR2Media(request, "uploads", path);
}

export async function HEAD(request: Request, context: RouteContext) {
  const { path } = await context.params;
  return serveR2Media(request, "uploads", path);
}
