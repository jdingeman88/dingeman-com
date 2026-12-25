import type { AlbumCard } from "./types";

const CATEGORY_WORDS = /\b(subset|insert|parallel|variation)s?\b/gi;

function cleanName(value: string): string {
  return value.replace(CATEGORY_WORDS, " ").replace(/\s+/g, " ").trim();
}

export function distinguishingNames(card: AlbumCard): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const raw of [card.subset, card.insertName, card.parallel, card.variation]) {
    const name = cleanName(raw ?? "");
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

export function cardCaption(card: AlbumCard): string {
  const names = distinguishingNames(card);
  return names.length ? `${card.player} · ${names.join(" · ")}` : card.player;
}

export function cardHeading(card: AlbumCard): string {
  const names = distinguishingNames(card);
  const extra = names.length ? ` ${names.join(" · ")}` : "";
  return `${card.year} ${card.setName} ${card.cardNumber} ${card.player}${extra}`;
}

export function setAlbumTitle(year: number, setName: string): string {
  return `${year} ${setName}`;
}

export function albumSetPath(year: number, setName: string): string {
  return `/tigervaultalbum/${year}/${encodeURIComponent(setName)}`;
}

export function albumCardPath(
  year: number,
  setName: string,
  cardId: number,
  sort?: string,
): string {
  const base = `${albumSetPath(year, setName)}/${cardId}`;
  return sort && sort !== "number" ? `${base}?sort=${encodeURIComponent(sort)}` : base;
}
