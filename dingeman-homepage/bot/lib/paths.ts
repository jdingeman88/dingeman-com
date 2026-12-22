import path from "node:path";
import { fileURLToPath } from "node:url";

/** Repo root that contains content/homepage.json (parent of dingeman-homepage/). */
export function siteRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../..");
}

export function homepageContentPath(): string {
  return path.join(siteRoot(), "content", "homepage.json");
}
