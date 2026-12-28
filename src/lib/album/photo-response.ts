import sharp from "sharp";
import {
  FALLBACK_FORMAT,
  normalizeEtag,
  parsePhotoFormat,
  photoUrl,
  photoVersion,
  type PhotoFormat,
  type PhotoSide,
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

/**
 * Keeps every pixel of the scan, so zooming in shows the same detail. AVIF
 * needs 4:4:4 color to keep small colored print crisp. Effort 0 takes an eighth
 * of the processor time of effort 3 for files about 7% larger at equal quality.
 */
export function encodePhoto(
  bytes: ArrayBuffer,
  format: PhotoFormat,
): Promise<Buffer> {
  const image = sharp(bytes).rotate();
  return (
    format === "avif"
      ? image.avif({ quality: 72, effort: 0, chromaSubsampling: "4:4:4" })
      : image.webp({ quality: 85, smartSubsample: true })
  ).toBuffer();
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
  const format = parsePhotoFormat(query.get("f"));
  const version = photoVersion(photo.path, photo.etag);

  // An undone crop can bring an old version back, so an old address must never
  // be cached with newer content.
  if (!format || query.get("v") !== version) {
    return new Response(null, {
      status: 307,
      headers: {
        ...UNCACHED,
        Location: photoUrl(cardId, side, version, format ?? FALLBACK_FORMAT),
      },
    });
  }

  const loaded = await source.load(photo.path, version);
  if (!loaded) return unavailable(502);

  let body: Buffer;
  try {
    body = await encodePhoto(loaded.bytes, format);
  } catch (error) {
    console.error("Album photo could not be encoded", { cardId, side, error });
    return unavailable(502);
  }

  const expected = normalizeEtag(photo.etag);
  const matches = expected !== null && normalizeEtag(loaded.etag) === expected;
  return new Response(new Uint8Array(body), {
    headers: {
      ...(matches ? CACHED : UNCACHED),
      "Content-Type": `image/${format}`,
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
