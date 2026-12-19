import Image from "next/image";
import Link from "next/link";
import hero from "@/public/hero.jpg";
import PublicationItem from "@/components/PublicationItem";
import Reveal from "@/components/Reveal";
import { courses, introEn, introKo, lab, professor } from "@/data/site";
import publications from "@/data/publications.json";
import awards from "@/data/awards.json";
import type { Award, Publication } from "@/lib/types";
import styles from "./page.module.css";

const RECENT_COUNT = 5;

export default function HomePage() {
  const recent = [...(publications as Publication[])]
    .sort((a, b) => b.year - a.year)
    .slice(0, RECENT_COUNT);
  const awardList = [...(awards as Award[])].sort((a, b) => b.year - a.year);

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
              {text}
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

      <Reveal as="section" className={styles.section} aria-labelledby="recent">
        <div className={styles.label}>
          <h2 id="recent" className="display" lang="en">
            Recent Publications
          </h2>
          <Link href="/publications/" className={styles.more}>
            전체 {publications.length}편 보기
          </Link>
        </div>
        <ul className={styles.pubList}>
          {recent.map((item) => (
            <PublicationItem key={item.id} item={item} />
          ))}
        </ul>
      </Reveal>

      <Reveal as="section" className={styles.section} id="about" aria-labelledby="about-h">
        <div className={styles.label}>
          <h2 id="about-h" className="display" lang="en">
            About
          </h2>
        </div>
        <div lang="en">
          <p className={`display ${styles.profName}`}>{professor.name}</p>
          <p className={styles.profTitle}>{professor.title}</p>
          <div className={styles.twoCol}>
            <div>
              <h3 className={styles.subhead}>Education</h3>
              <ul className={styles.plainList}>
                {professor.education.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={styles.subhead}>Professional Experience</h3>
              <ul className={styles.plainList}>
                {professor.experience.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className={styles.section} id="courses" aria-labelledby="courses-h">
        <div className={styles.label}>
          <h2 id="courses-h" className="display" lang="en">
            Courses
          </h2>
        </div>
        <div className={styles.twoCol}>
          {(
            [
              ["Undergraduate", courses.undergraduate],
              ["Graduate", courses.graduate],
            ] as const
          ).map(([level, list]) => (
            <div key={level}>
              <h3 className={styles.subhead} lang="en">
                {level}
              </h3>
              <ul className={styles.courseList}>
                {list.map((course) => (
                  <li key={course.ko}>
                    {course.ko}
                    <span lang="en">{course.en}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className={styles.section} id="awards" aria-labelledby="awards-h">
        <div className={styles.label}>
          <h2 id="awards-h" className="display" lang="en">
            Awards
          </h2>
        </div>
        <ul className={styles.awardList}>
          {awardList.map((award) => (
            <li key={award.id}>
              <span className={`display ${styles.awardYear}`}>{award.year}</span>
              <span>{award.title}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}
