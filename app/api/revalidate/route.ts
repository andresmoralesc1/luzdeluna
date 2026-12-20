import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(req: NextRequest) {
  const secret = process.env.VERCEL_REVALIDATE_SECRET;
  const provided =
    req.headers.get("x-revalidate-secret") ||
    req.nextUrl.searchParams.get("secret");

  if (!secret || provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("catalog");
  revalidatePath("/");
  revalidatePath("/catalogo");
  return NextResponse.json({ revalidated: true, ts: Date.now() });
}
