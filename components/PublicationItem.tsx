import type { Publication } from "@/lib/types";
import styles from "./PublicationItem.module.css";

/** "https://doi.org/10.xxxx/yyy" → "10.xxxx/yyy" */
function doiLabel(doi: string) {
  return doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
}

export default function PublicationItem({ item }: { item: Publication }) {
  return (
    <li className={styles.item}>
      <p className={styles.title}>{item.title}</p>
      <p className={styles.authors}>{item.authors}</p>
      <p className={styles.venue}>
        <span>{item.venue}</span>
        {item.doi && (
          <a className={styles.doi} href={item.doi} target="_blank" rel="noopener noreferrer">
            <span className="visually-hidden">DOI </span>
            {doiLabel(item.doi)}
          </a>
        )}
      </p>
    </li>
  );
}
