export const ALBUM_SORTS = [
  "number",
  "player",
  "subset",
  "parallel",
  "insert",
] as const;

export type AlbumSort = (typeof ALBUM_SORTS)[number];

export type AlbumCard = {
  id: number;
  year: number;
  cardNumber: string;
  player: string;
  brand: string;
  setName: string;
  subset: string;
  insertName: string;
  parallel: string;
  variation: string;
  /** Changes with the photo's content. Null when there is no photo. */
  frontVersion: string | null;
  backVersion: string | null;
};

export type AlbumSetSummary = {
  setName: string;
  brand: string;
};
