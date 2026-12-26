import { lab } from "@/data/site";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <p className={styles.name}>{lab.nameKo}</p>
          <p lang="en">{lab.nameEn}</p>
        </div>
        <div>
          {lab.address.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div>
          <p lang="en">Contact</p>
          <p>
            <a href={`mailto:${lab.email}`}>{lab.email}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
