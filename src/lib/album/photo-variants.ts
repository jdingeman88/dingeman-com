import { createHash } from "node:crypto";

export type PhotoSide = "front" | "back";

/** Bump when the encoding changes, so cached photos get new addresses. */
const ENCODING_REVISION = 3;

export type PhotoFormat = "avif" | "webp";

/** WebP is only for browsers that cannot show AVIF. */
export const FALLBACK_FORMAT: PhotoFormat = "webp";

export function parsePhotoFormat(value: string | null): PhotoFormat | null {
  return value === "avif" || value === "webp" ? value : null;
}

export function normalizeEtag(etag: string | null | undefined): string | null {
  return etag?.trim().replace(/^W\//, "").replace(/^"|"$/g, "") || null;
}

/**
 * TigerVault can overwrite a photo under the same path, so the version comes
 * from storage's content hash. The path is only a fallback.
 */
export function photoVersion(path: string, etag: string | null): string {
  const content = normalizeEtag(etag) ?? `path:${path}`;
  return createHash("sha256")
    .update(`${ENCODING_REVISION}:${content}`)
    .digest("hex")
    .slice(0, 16);
}

export function photoUrl(
  cardId: number,
  side: PhotoSide,
  version: string,
  format: PhotoFormat,
): string {
  return `/tigervaultalbum/photo/${cardId}/${side}?v=${version}&f=${format}`;
}
