import { NextResponse } from "next/server";
import { getOwnedCardImagePath } from "@/lib/album/db";
import { signedCardImageUrl } from "@/lib/album/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ cardId: string; side: string }> },
) {
  const { cardId: cardParam, side } = await context.params;
  const cardId = Number(cardParam);
  if (!Number.isInteger(cardId) || (side !== "front" && side !== "back")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const path = await getOwnedCardImagePath(cardId, side);
  if (!path) {
    return new NextResponse("The photo is not available", { status: 404 });
  }

  const signed = await signedCardImageUrl(path);
  if (!signed) {
    return new NextResponse("The photo is not available", { status: 404 });
  }

  return NextResponse.redirect(signed, 307);
}
