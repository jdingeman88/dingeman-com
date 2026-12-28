import { notFound } from "next/navigation";
import {
  albumCardPath,
  albumSetPath,
  cardHeading,
  distinguishingNames,
} from "@/lib/album/captions";
import {
  albumDataConfigured,
  getOwnedCard,
  listOwnedCards,
} from "@/lib/album/db";
import type { PhotoSide } from "@/lib/album/photo-variants";
import { parseAlbumSort, sortAlbumCards } from "@/lib/album/sort";
import { AlbumPhoto } from "../../../album-photo";
import styles from "../../../album.module.css";

export const dynamic = "force-dynamic";

function Photo({
  cardId,
  side,
  version,
  alt,
}: {
  cardId: number;
  side: PhotoSide;
  version: string | null;
  alt: string;
}) {
  if (!version) {
    return <div className={styles.photoMissing}>The photo is not available</div>;
  }
  return (
    <AlbumPhoto cardId={cardId} side={side} version={version} alt={alt} />
  );
}

export default async function AlbumCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ year: string; set: string; cardId: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { year: yearParam, set: setParam, cardId: cardParam } = await params;
  const query = await searchParams;
  const year = Number(yearParam);
  const setName = decodeURIComponent(setParam);
  const cardId = Number(cardParam);
  const sort = parseAlbumSort(query.sort);
  if (!Number.isInteger(year) || !setName || !Number.isInteger(cardId)) {
    notFound();
  }

  if (!albumDataConfigured()) {
    return (
      <main className={styles.main}>
        <p className={styles.notice}>The collection album is not connected yet.</p>
      </main>
    );
  }

  const card = await getOwnedCard(cardId);
  if (!card || card.year !== year || card.setName !== setName) notFound();

  const cards = sortAlbumCards(await listOwnedCards(year, setName), sort);
  const index = cards.findIndex((entry) => entry.id === card.id);
  const previous = index > 0 ? cards[index - 1] : null;
  const next = index >= 0 && index < cards.length - 1 ? cards[index + 1] : null;
  const names = distinguishingNames(card);
  const setHref = `${albumSetPath(year, setName)}${
    sort === "number" ? "" : `?sort=${sort}`
  }`;

  return (
    <>
      <main className={styles.main}>
        <p className={styles.kicker}>Card</p>
        <h1 className={styles.title}>{cardHeading(card)}</h1>
        <p className={styles.lead}>
          Larger front and back. Cost and values are not shown.
        </p>
        <div className={styles.nav}>
          {previous ? (
            <a
              className={styles.buttonSecondary}
              href={albumCardPath(year, setName, previous.id, sort)}
            >
              Previous card
            </a>
          ) : (
            <span className={`${styles.buttonSecondary} ${styles.buttonDisabled}`}>
              Previous card
            </span>
          )}
          <a className={styles.button} href={setHref}>
            Back to set
          </a>
          {next ? (
            <a
              className={styles.buttonSecondary}
              href={albumCardPath(year, setName, next.id, sort)}
            >
              Next card
            </a>
          ) : (
            <span className={`${styles.buttonSecondary} ${styles.buttonDisabled}`}>
              Next card
            </span>
          )}
          <a className={styles.buttonSecondary} href={`/tigervaultalbum/${year}`}>
            Back to {year}
          </a>
          <a className={styles.buttonSecondary} href="/tigervaultalbum">
            All years
          </a>
        </div>
        <div className={styles.pair}>
          <figure>
            <Photo
              cardId={card.id}
              side="front"
              version={card.frontVersion}
              alt={`${card.player} card front`}
            />
            <figcaption>Front</figcaption>
          </figure>
          <figure>
            <Photo
              cardId={card.id}
              side="back"
              version={card.backVersion}
              alt={`${card.player} card back`}
            />
            <figcaption>Back</figcaption>
          </figure>
        </div>
        <section className={styles.details}>
          <dl>
            <dt>Year</dt>
            <dd>{card.year}</dd>
            <dt>Set</dt>
            <dd>{card.setName}</dd>
            <dt>Card number</dt>
            <dd>{card.cardNumber}</dd>
            <dt>Player</dt>
            <dd>{card.player}</dd>
            {names.length ? (
              <>
                <dt>Name</dt>
                <dd>{names.join(" · ")}</dd>
              </>
            ) : null}
          </dl>
        </section>
      </main>
      <footer className={styles.footer}>dingeman.com photo album · view only</footer>
    </>
  );
}
