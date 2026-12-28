import { createHash } from "node:crypto";

export type PhotoSide = "front" | "back";

/** Bump when the encoding changes, so cached photos get new addresses. */
const ENCODING_REVISION = 1;

const WIDTH_QUALITY = {
  400: 80,
  640: 80,
  960: 80,
  1200: 82,
  1600: 82,
} as const;

export type PhotoWidth = keyof typeof WIDTH_QUALITY;

export const DEFAULT_WIDTH: PhotoWidth = 1200;

const GRID_WIDTHS: PhotoWidth[] = [400, 640, 960];
const LARGE_WIDTHS: PhotoWidth[] = [640, 960, 1200, 1600];

// These follow the column math of .cards and .pair in album.module.css.
export const GRID_SIZES =
  "(max-width: 403px) calc(100vw - 66px), (max-width: 591px) calc(50vw - 52px), (max-width: 779px) calc(33.3vw - 47px), 198px";
export const LARGE_SIZES =
  "(max-width: 720px) calc(100vw - 42px), (max-width: 1224px) calc(50vw - 31px), 582px";

export function parsePhotoWidth(value: string | null): PhotoWidth | null {
  return value && Object.hasOwn(WIDTH_QUALITY, value)
    ? (Number(value) as PhotoWidth)
    : null;
}

export function photoQuality(width: PhotoWidth): number {
  return WIDTH_QUALITY[width];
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
  width: PhotoWidth,
): string {
  return `/tigervaultalbum/photo/${cardId}/${side}?v=${version}&w=${width}`;
}

function photoSources(
  cardId: number,
  side: PhotoSide,
  version: string,
  widths: PhotoWidth[],
  fallback: PhotoWidth,
) {
  return {
    src: photoUrl(cardId, side, version, fallback),
    srcSet: widths
      .map((width) => `${photoUrl(cardId, side, version, width)} ${width}w`)
      .join(", "),
  };
}

export function gridPhoto(cardId: number, side: PhotoSide, version: string) {
  return {
    ...photoSources(cardId, side, version, GRID_WIDTHS, 400),
    sizes: GRID_SIZES,
  };
}

export function largePhoto(cardId: number, side: PhotoSide, version: string) {
  return {
    ...photoSources(cardId, side, version, LARGE_WIDTHS, DEFAULT_WIDTH),
    sizes: LARGE_SIZES,
  };
}
