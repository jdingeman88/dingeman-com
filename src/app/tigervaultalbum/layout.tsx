import type { Metadata } from "next";
import styles from "./album.module.css";

export const metadata: Metadata = {
  title: "TigerVault Pro Collection Photo Album",
  description:
    "View-only photo album of the TigerVault collection. Years, sets, and card photos. No cost or values.",
};

export default function AlbumLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <a className={styles.brand} href="/tigervaultalbum">
          <img src="/tigervault-emblem.png" alt="TigerVault emblem" />
          <span className={styles.brandText}>
            <span className={styles.wordmark}>
              dingeman<span>.com</span>
            </span>
            <span className={styles.subtitle}>
              TigerVault Pro Collection Photo Album
            </span>
          </span>
        </a>
        <p className={styles.viewOnly}>View only · no cost · no values</p>
      </header>
      {children}
    </div>
  );
}
