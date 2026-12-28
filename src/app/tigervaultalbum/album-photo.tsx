import { photoUrl, type PhotoSide } from "@/lib/album/photo-variants";
import styles from "./album.module.css";

export function AlbumPhoto({
  cardId,
  side,
  version,
  alt,
  loading,
}: {
  cardId: number;
  side: PhotoSide;
  version: string;
  alt: string;
  loading?: "eager" | "lazy";
}) {
  return (
    <picture className={styles.picture}>
      <source
        type="image/avif"
        srcSet={photoUrl(cardId, side, version, "avif")}
      />
      <img
        className={styles.photo}
        loading={loading}
        src={photoUrl(cardId, side, version, "webp")}
        alt={alt}
      />
    </picture>
  );
}
