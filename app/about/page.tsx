import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { courses, lab, professor } from "@/data/site";
import awards from "@/data/awards.json";
import type { Award } from "@/lib/types";
import list from "@/components/YearList.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About",
  description: `충북대학교 ${lab.nameKo} 소개. 지도교수 약력, 담당 교과목, 수상 내역.`,
};

export default function AboutPage() {
  const awardList = [...(awards as Award[])].sort((a, b) => b.year - a.year);

  return (
    <div className="container">
      <div className={list.pageHead}>
        <h1 className={`display ${list.pageTitle}`} lang="en">
          About
        </h1>
      </div>

      <section className={styles.section} aria-labelledby="professor-h">
        <div className={styles.label}>
          <h2 id="professor-h" className="display" lang="en">
            Professor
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
      </section>

      <Reveal as="section" className={styles.section} aria-labelledby="courses-h">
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
          ).map(([level, items]) => (
            <div key={level}>
              <h3 className={styles.subhead} lang="en">
                {level}
              </h3>
              <ul className={styles.courseList}>
                {items.map((course) => (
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

      <Reveal as="section" className={styles.section} aria-labelledby="awards-h">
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
