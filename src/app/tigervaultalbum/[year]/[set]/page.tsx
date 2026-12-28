import { notFound } from "next/navigation";
import {
  albumCardPath,
  cardCaption,
  setAlbumTitle,
} from "@/lib/album/captions";
import { albumDataConfigured, listOwnedCards } from "@/lib/album/db";
import { gridPhoto } from "@/lib/album/photo-variants";
import { parseAlbumSort, sortAlbumCards } from "@/lib/album/sort";
import { ALBUM_SORTS, type AlbumSort } from "@/lib/album/types";
import styles from "../../album.module.css";

export const dynamic = "force-dynamic";

/** Two full rows on a desktop. Later photos load as they are scrolled to. */
const EAGER_PHOTOS = 12;

const SORT_LABELS: Record<AlbumSort, string> = {
  number: "Sort by number",
  player: "Player",
  subset: "Subset",
  parallel: "Parallel",
  insert: "Insert",
};

export default async function AlbumSetPage({
  params,
  searchParams,
}: {
  params: Promise<{ year: string; set: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { year: yearParam, set: setParam } = await params;
  const query = await searchParams;
  const year = Number(yearParam);
  const setName = decodeURIComponent(setParam);
  const sort = parseAlbumSort(query.sort);
  if (!Number.isInteger(year) || !setName) notFound();

  if (!albumDataConfigured()) {
    return (
      <main className={styles.main}>
        <p className={styles.notice}>The collection album is not connected yet.</p>
      </main>
    );
  }

  const cards = sortAlbumCards(await listOwnedCards(year, setName), sort);
  if (!cards.length) notFound();
  const title = setAlbumTitle(year, setName);

  return (
    <>
      <main className={styles.main}>
        <p className={styles.kicker}>Set album</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>
          Every owned card for this year and set, together.
        </p>
        <div className={styles.nav}>
          <a className={styles.button} href={`/tigervaultalbum/${year}`}>
            Back to {year}
          </a>
          <a className={styles.buttonSecondary} href="/tigervaultalbum">
            All years
          </a>
          <a className={styles.buttonSecondary} href="/">
            Back to dingeman.com
          </a>
        </div>
        <div className={styles.sort}>
          {ALBUM_SORTS.map((option) => {
            const href =
              option === "number"
                ? `/tigervaultalbum/${year}/${encodeURIComponent(setName)}`
                : `/tigervaultalbum/${year}/${encodeURIComponent(setName)}?sort=${option}`;
            return (
              <a
                key={option}
                className={
                  option === sort ? styles.buttonActive : styles.buttonSecondary
                }
                href={href}
              >
                {SORT_LABELS[option]}
              </a>
            );
          })}
        </div>
        <div className={styles.cards}>
          {cards.map((card, index) => (
            <a
              key={card.id}
              className={styles.cardTile}
              href={albumCardPath(year, setName, card.id, sort)}
            >
              {card.frontVersion ? (
                <img
                  className={styles.photo}
                  {...gridPhoto(card.id, "front", card.frontVersion)}
                  loading={index < EAGER_PHOTOS ? "eager" : "lazy"}
                  alt={`${card.player} front`}
                />
              ) : (
                <div className={styles.photoMissing}>
                  The photo is not available
                </div>
              )}
              <span className={styles.cardNumber}>{card.cardNumber}</span>
              <span className={styles.cardCaption}>{cardCaption(card)}</span>
            </a>
          ))}
        </div>
      </main>
      <footer className={styles.footer}>
        dingeman.com photo album · {cards.length} owned {title} cards shown
        together
      </footer>
    </>
  );
}
