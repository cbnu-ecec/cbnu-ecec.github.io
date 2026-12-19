import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={`container ${styles.wrap}`}>
      <p className={`display ${styles.code}`}>404</p>
      <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
      <p className={styles.text}>주소가 바뀌었거나 없는 페이지입니다.</p>
      <Link href="/">홈으로 가기</Link>
    </div>
  );
}
