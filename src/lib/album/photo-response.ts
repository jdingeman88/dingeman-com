import sharp from "sharp";
import {
  DEFAULT_WIDTH,
  normalizeEtag,
  parsePhotoWidth,
  photoQuality,
  photoUrl,
  photoVersion,
  type PhotoSide,
  type PhotoWidth,
} from "./photo-variants.ts";

export type StoredPhoto = { path: string; etag: string | null };
export type PhotoBytes = { bytes: ArrayBuffer; etag: string | null };

export type PhotoSource = {
  find(cardId: number, side: PhotoSide): Promise<StoredPhoto | null>;
  load(path: string, version: string): Promise<PhotoBytes | null>;
};

// A year in the browser. Thirty days on the CDN limits how long it can hold a
// photo whose card has left the album.
const CACHED = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "Vercel-CDN-Cache-Control": "public, max-age=2592000",
};
const UNCACHED = { "Cache-Control": "no-store" };

export function resizePhoto(
  bytes: ArrayBuffer,
  width: PhotoWidth,
): Promise<Buffer> {
  return sharp(bytes)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: photoQuality(width), smartSubsample: true })
    .toBuffer();
}

export async function albumPhotoResponse(
  request: Request,
  cardParam: string,
  side: string,
  source: PhotoSource,
): Promise<Response> {
  const cardId = Number(cardParam);
  if (!Number.isInteger(cardId) || (side !== "front" && side !== "back")) {
    return new Response("Not found", { status: 404, headers: UNCACHED });
  }

  const photo = await source.find(cardId, side);
  if (!photo) return unavailable(404);

  const query = new URL(request.url).searchParams;
  const width = parsePhotoWidth(query.get("w"));
  const version = photoVersion(photo.path, photo.etag);

  // An undone crop can bring an old version back, so an old address must never
  // be cached with newer content.
  if (!width || query.get("v") !== version) {
    return new Response(null, {
      status: 307,
      headers: {
        ...UNCACHED,
        Location: photoUrl(cardId, side, version, width ?? DEFAULT_WIDTH),
      },
    });
  }

  const loaded = await source.load(photo.path, version);
  if (!loaded) return unavailable(502);

  let body: Buffer;
  try {
    body = await resizePhoto(loaded.bytes, width);
  } catch (error) {
    console.error("Album photo could not be resized", { cardId, side, error });
    return unavailable(502);
  }

  const expected = normalizeEtag(photo.etag);
  const matches = expected !== null && normalizeEtag(loaded.etag) === expected;
  return new Response(new Uint8Array(body), {
    headers: {
      ...(matches ? CACHED : UNCACHED),
      "Content-Type": "image/webp",
      "Content-Length": String(body.byteLength),
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function unavailable(status: number): Response {
  return new Response("The photo is not available", {
    status,
    headers: UNCACHED,
  });
}
