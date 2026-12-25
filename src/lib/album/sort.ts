import { ALBUM_SORTS, type AlbumCard, type AlbumSort } from "./types";

export function parseAlbumSort(value: string | string[] | undefined): AlbumSort {
  const raw = Array.isArray(value) ? value[0] : value;
  return ALBUM_SORTS.includes(raw as AlbumSort) ? (raw as AlbumSort) : "number";
}

function compareText(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

export function sortAlbumCards(cards: AlbumCard[], sort: AlbumSort): AlbumCard[] {
  const copy = [...cards];
  copy.sort((a, b) => {
    const primary =
      sort === "player"
        ? compareText(a.player, b.player)
        : sort === "subset"
          ? compareText(a.subset, b.subset)
          : sort === "parallel"
            ? compareText(a.parallel, b.parallel)
            : sort === "insert"
              ? compareText(a.insertName, b.insertName)
              : compareText(a.cardNumber, b.cardNumber);
    if (primary !== 0) return primary;
    const byNumber = compareText(a.cardNumber, b.cardNumber);
    if (byNumber !== 0) return byNumber;
    const byPlayer = compareText(a.player, b.player);
    if (byPlayer !== 0) return byPlayer;
    return a.id - b.id;
  });
  return copy;
}
