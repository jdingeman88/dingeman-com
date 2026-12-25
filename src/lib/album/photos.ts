const SAFE_PATH = /^cards\/[A-Za-z0-9/_\.-]+$/;

export function isSafeCardImagePath(path: string): boolean {
  return (
    SAFE_PATH.test(path) &&
    !path.includes("..") &&
    !path.startsWith("/")
  );
}

export async function signedCardImageUrl(objectPath: string): Promise<string | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "card-images";
  if (!supabaseUrl || !secret || !isSafeCardImagePath(objectPath)) {
    return null;
  }

  const encodedPath = objectPath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/${bucket}/${encodedPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        apikey: secret,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn: 60 * 10 }),
      cache: "no-store",
    },
  );
  if (!response.ok) return null;
  const payload = (await response.json()) as { signedURL?: string; signedUrl?: string };
  const signed = payload.signedURL || payload.signedUrl;
  if (!signed) return null;
  if (signed.startsWith("http")) return signed;
  return `${supabaseUrl}/storage/v1${signed.startsWith("/") ? signed : `/${signed}`}`;
}
