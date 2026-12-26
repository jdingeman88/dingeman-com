import { Pool, type QueryResult, type QueryResultRow } from "pg";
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
  hasFront: boolean;
  hasBack: boolean;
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
    hasFront: Boolean(row.hasFront),
    hasBack: Boolean(row.hasBack),
  };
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
  ("frontImagePath" IS NOT NULL AND "frontImagePath" <> '') AS "hasFront",
  ("backImagePath" IS NOT NULL AND "backImagePath" <> '') AS "hasBack"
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
     WHERE status = $1 AND year = $2 AND "setName" = $3`,
    [OWNED, year, setName],
  );
  return result.rows.map(mapCard);
}

export async function getOwnedCard(cardId: number): Promise<AlbumCard | null> {
  const result = await readQuery<CardRow>(
    `SELECT ${CARD_SELECT}
     FROM "Card"
     WHERE status = $1 AND id = $2`,
    [OWNED, cardId],
  );
  return result.rows[0] ? mapCard(result.rows[0]) : null;
}

export async function getOwnedCardImagePath(
  cardId: number,
  side: "front" | "back",
): Promise<string | null> {
  const column = side === "front" ? "frontImagePath" : "backImagePath";
  const result = await readQuery<{ path: string | null }>(
    `SELECT "${column}" AS path
     FROM "Card"
     WHERE status = $1 AND id = $2`,
    [OWNED, cardId],
  );
  const path = result.rows[0]?.path?.trim() ?? "";
  return path || null;
}
