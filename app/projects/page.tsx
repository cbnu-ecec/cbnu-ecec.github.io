import type { Metadata } from "next";
import projects from "@/data/projects.json";
import { groupByYear, type Project } from "@/lib/types";
import { lab } from "@/data/site";
import Reveal from "@/components/Reveal";
import list from "@/components/YearList.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Projects & Reports",
  description: `충북대학교 ${lab.nameKo}이 수행한 연구 프로젝트와 보고서 목록 (2006–현재).`,
};

export default function ProjectsPage() {
  const items = projects as Project[];
  const groups = groupByYear(items);

  return (
    <div className="container">
      <div className={list.pageHead}>
        <div>
          <h1 className={`display ${list.pageTitle}`} lang="en">
            Projects &amp; Reports
          </h1>
          <p className={list.count}>전체 {items.length}건</p>
        </div>
      </div>

      {groups.map(([year, entries]) => (
        <Reveal as="section" key={year} className={list.group} aria-labelledby={`y${year}`}>
          <h2 id={`y${year}`} className={`display ${list.year}`}>
            {year}
          </h2>
          <ul className={`${list.list} ${styles.list}`}>
            {entries.map((item) => (
              <li key={item.id} className={styles.item}>
                <p className={styles.title}>{item.title}</p>
                {item.funder && <p className={styles.funder}>{item.funder}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}

      <div className={styles.footnote}>
        <p>* 표시는 연구책임자(PI)로 수행한 과제를 의미합니다.</p>
        <p lang="en">* Indicates projects led as Principal Investigator (PI).</p>
      </div>
    </div>
  );
}
