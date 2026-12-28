import { getOwnedCardPhoto } from "@/lib/album/db";
import { albumPhotoResponse } from "@/lib/album/photo-response";
import { loadCardImage } from "@/lib/album/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ cardId: string; side: string }> },
) {
  const { cardId, side } = await context.params;
  return albumPhotoResponse(request, cardId, side, {
    find: getOwnedCardPhoto,
    load: loadCardImage,
  });
}
