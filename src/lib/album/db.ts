import { Pool, type QueryResult, type QueryResultRow } from "pg";
import type { StoredPhoto } from "./photo-response.ts";
import { photoVersion, type PhotoSide } from "./photo-variants.ts";
import { cardImageBucket } from "./photos.ts";
import type { AlbumCard, AlbumSetSummary } from "./types";

const OWNED = "OWNED";

type CardRow = QueryResultRow & {
  id: number;
  year: number;
  cardNumber: string;
  player: string;
  brand: string;
  setName: string;
  subset: string | null;
  insertName: string | null;
  parallel: string | null;
  variation: string | null;
  frontPath: string | null;
  frontEtag: string | null;
  backPath: string | null;
  backEtag: string | null;
};

let pool: Pool | null = null;

export function albumDataConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Album collection data is not configured.");
  }
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 4,
      ssl: connectionString.includes("localhost")
        ? undefined
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function readQuery<T extends QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<QueryResult<T>> {
  const client = await getPool().connect();
  let discard = false;
  try {
    // Keep the read-only flag inside this transaction. A session-level SET
    // survives on the shared pooler and later blocks TigerVault saves.
    await client.query("BEGIN READ ONLY");
    const result = await client.query<T>(text, values);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      discard = true;
    }
    throw error;
  } finally {
    client.release(discard);
  }
}

function mapCard(row: CardRow): AlbumCard {
  return {
    id: row.id,
    year: row.year,
    cardNumber: row.cardNumber,
    player: row.player,
    brand: row.brand,
    setName: row.setName,
    subset: row.subset?.trim() ?? "",
    insertName: row.insertName?.trim() ?? "",
    parallel: row.parallel?.trim() ?? "",
    variation: row.variation?.trim() ?? "",
    frontVersion: row.frontPath
      ? photoVersion(row.frontPath, row.frontEtag)
      : null,
    backVersion: row.backPath ? photoVersion(row.backPath, row.backEtag) : null,
  };
}

/** Storage's content hash for the photo in `column`. The bucket is always $1. */
function etagOf(column: "frontImagePath" | "backImagePath"): string {
  return `(SELECT o.metadata->>'eTag' FROM storage.objects o
    WHERE o.bucket_id = $1 AND o.name = "Card"."${column}")`;
}

const CARD_SELECT = `
  id,
  year,
  "cardNumber",
  player,
  brand,
  "setName",
  subset,
  "insertName",
  parallel,
  variation,
  NULLIF(TRIM("frontImagePath"), '') AS "frontPath",
  ${etagOf("frontImagePath")} AS "frontEtag",
  NULLIF(TRIM("backImagePath"), '') AS "backPath",
  ${etagOf("backImagePath")} AS "backEtag"
`;

export async function listOwnedYears(): Promise<number[]> {
  const result = await readQuery<{ year: number }>(
    `SELECT DISTINCT year FROM "Card" WHERE status = $1 ORDER BY year DESC`,
    [OWNED],
  );
  return result.rows.map((row) => row.year);
}

export async function listOwnedSets(year: number): Promise<AlbumSetSummary[]> {
  const result = await readQuery<{ setName: string; brand: string }>(
    `SELECT "setName", MIN(brand) AS brand
     FROM "Card"
     WHERE status = $1 AND year = $2
     GROUP BY "setName"
     ORDER BY "setName" ASC`,
    [OWNED, year],
  );
  return result.rows;
}

export async function listOwnedCards(
  year: number,
  setName: string,
): Promise<AlbumCard[]> {
  const result = await readQuery<CardRow>(
    `SELECT ${CARD_SELECT}
     FROM "Card"
     WHERE status = $2 AND year = $3 AND "setName" = $4`,
    [cardImageBucket(), OWNED, year, setName],
  );
  return result.rows.map(mapCard);
}

export async function getOwnedCard(cardId: number): Promise<AlbumCard | null> {
  const result = await readQuery<CardRow>(
    `SELECT ${CARD_SELECT}
     FROM "Card"
     WHERE status = $2 AND id = $3`,
    [cardImageBucket(), OWNED, cardId],
  );
  return result.rows[0] ? mapCard(result.rows[0]) : null;
}

export async function getOwnedCardPhoto(
  cardId: number,
  side: PhotoSide,
): Promise<StoredPhoto | null> {
  const column = side === "front" ? "frontImagePath" : "backImagePath";
  const result = await readQuery<{ path: string | null; etag: string | null }>(
    `SELECT "${column}" AS path, ${etagOf(column)} AS etag
     FROM "Card"
     WHERE status = $2 AND id = $3`,
    [cardImageBucket(), OWNED, cardId],
  );
  const row = result.rows[0];
  const path = row?.path?.trim();
  return path ? { path, etag: row.etag } : null;
}
