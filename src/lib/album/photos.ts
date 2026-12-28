import type { PhotoBytes } from "./photo-response.ts";

const SAFE_PATH = /^cards\/[A-Za-z0-9/_\.-]+$/;

export function isSafeCardImagePath(path: string): boolean {
  return (
    SAFE_PATH.test(path) &&
    !path.includes("..") &&
    !path.startsWith("/")
  );
}

export function cardImageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || "card-images";
}

export async function loadCardImage(
  objectPath: string,
  version: string,
): Promise<PhotoBytes | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !secret || !isSafeCardImagePath(objectPath)) {
    return null;
  }

  const encodedPath = objectPath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  // The version keeps storage's own CDN from answering with the photo that was
  // at this path before an overwrite.
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/authenticated/${cardImageBucket()}/${encodedPath}?v=${version}`,
    {
      headers: { Authorization: `Bearer ${secret}`, apikey: secret },
      cache: "no-store",
    },
  );
  if (!response.ok) return null;
  return {
    bytes: await response.arrayBuffer(),
    etag: response.headers.get("etag"),
  };
}
