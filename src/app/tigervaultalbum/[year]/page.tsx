import { notFound } from "next/navigation";
import { albumSetPath } from "@/lib/album/captions";
import {
  albumDataConfigured,
  listOwnedSets,
  listOwnedYears,
} from "@/lib/album/db";
import styles from "../album.module.css";

export const dynamic = "force-dynamic";

export default async function AlbumYearPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year: yearParam } = await params;
  const year = Number(yearParam);
  if (!Number.isInteger(year)) notFound();

  if (!albumDataConfigured()) {
    return (
      <main className={styles.main}>
        <p className={styles.notice}>The collection album is not connected yet.</p>
      </main>
    );
  }

  const years = await listOwnedYears();
  if (!years.includes(year)) notFound();
  const sets = await listOwnedSets(year);

  return (
    <>
      <main className={styles.main}>
        <p className={styles.kicker}>Year</p>
        <h1 className={styles.title}>{year}</h1>
        <p className={styles.lead}>
          Choose a set. Each set is an album for that year.
        </p>
        <div className={styles.nav}>
          <a className={styles.button} href="/tigervaultalbum">
            All years
          </a>
          <a className={styles.buttonSecondary} href="/tigervaultalbum">
            Back
          </a>
          <a className={styles.buttonSecondary} href="/">
            Back to dingeman.com
          </a>
        </div>
        <div className={styles.sets}>
          {sets.map((set) => (
            <a
              key={set.setName}
              className={styles.setTile}
              href={albumSetPath(year, set.setName)}
            >
              <span className={styles.setName}>{set.setName}</span>
              <span className={styles.setBrand}>{set.brand}</span>
            </a>
          ))}
        </div>
      </main>
      <footer className={styles.footer}>
        dingeman.com photo album · {year} sets
      </footer>
    </>
  );
}
