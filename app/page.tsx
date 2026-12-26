import Image from "next/image";
import hero from "@/public/hero.jpg";
import Reveal from "@/components/Reveal";
import { introEn, introKo, lab } from "@/data/site";
import styles from "./page.module.css";

// 연구실 이름이 줄 중간에서 끊기지 않게 하고, 가운뎃점 앞뒤에서도 줄이 바뀌지 않게 한다.
const keepTogether = (text: string) =>
  text
    .replaceAll(lab.nameKo, lab.nameKo.replaceAll(" ", "\u00A0"))
    .replaceAll("·", "\u2060·\u2060");

export default function HomePage() {
  return (
    <div className="container">
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.affiliation}>{lab.affiliationKo}</p>
          <h1 className={styles.title}>{lab.nameKo}</h1>
          <p className={`display ${styles.titleEn}`} lang="en">
            {lab.nameEn}
          </p>
          <p className={styles.affiliationEn} lang="en">
            {lab.affiliationEn}
          </p>
        </div>
        <Image
          src={hero}
          alt="학회에 참석한 연구실 구성원 단체 사진"
          className={styles.heroImage}
          sizes="(max-width: 56rem) 100vw, 40rem"
          placeholder="blur"
          priority
        />
      </section>

      <Reveal as="section" className={styles.intro} aria-label="연구실 소개">
        <div>
          {introKo.map((text, i) => (
            <p key={i} className={i === 0 ? styles.lead : undefined}>
              {keepTogether(text)}
            </p>
          ))}
        </div>
        <div lang="en" className={styles.introEn}>
          {introEn.map((text, i) => (
            <p key={i} className={i === 0 ? styles.lead : undefined}>
              {text}
            </p>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
