import { albumDataConfigured, listOwnedYears } from "@/lib/album/db";
import styles from "./album.module.css";

export const dynamic = "force-dynamic";

export default async function AlbumHomePage() {
  let years: number[] = [];
  let error = "";
  if (!albumDataConfigured()) {
    error = "The collection album is not connected yet.";
  } else {
    try {
      years = await listOwnedYears();
    } catch {
      error = "The collection album could not be loaded.";
    }
  }

  return (
    <>
      <main className={styles.main}>
        <p className={styles.kicker}>Photo album</p>
        <h1 className={styles.title}>Choose a year</h1>
        <p className={styles.lead}>
          Pick a year, then a set. Cards come from the TigerVault collection.
        </p>
        <div className={styles.nav}>
          <a className={styles.buttonSecondary} href="/">
            Back to dingeman.com
          </a>
        </div>
        {error ? <p className={styles.notice}>{error}</p> : null}
        <div className={styles.years}>
          {years.map((year) => (
            <a
              key={year}
              className={styles.yearTile}
              href={`/tigervaultalbum/${year}`}
            >
              {year}
            </a>
          ))}
        </div>
      </main>
      <footer className={styles.footer}>
        dingeman.com photo album · view only
      </footer>
    </>
  );
}
