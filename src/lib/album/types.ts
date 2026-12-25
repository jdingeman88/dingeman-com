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
  hasFront: boolean;
  hasBack: boolean;
};

export type AlbumSetSummary = {
  setName: string;
  brand: string;
};
