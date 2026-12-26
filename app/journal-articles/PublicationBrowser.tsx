"use client";

import { useMemo, useState } from "react";
import PublicationItem from "@/components/PublicationItem";
import Reveal from "@/components/Reveal";
import { groupByYear, type Publication } from "@/lib/types";
import list from "@/components/YearList.module.css";
import styles from "./PublicationBrowser.module.css";

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

export default function PublicationBrowser({ items }: { items: Publication[] }) {
  const [query, setQuery] = useState("");

  const indexed = useMemo(
    () =>
      items.map((item) => ({
        item,
        text: normalize(`${item.title} ${item.authors} ${item.venue} ${item.year}`),
      })),
    [items],
  );

  const terms = normalize(query).split(" ").filter(Boolean);
  const matches = terms.length
    ? indexed.filter(({ text }) => terms.every((term) => text.includes(term))).map((x) => x.item)
    : items;
  const groups = groupByYear(matches);

  return (
    <div className="container">
      <div className={list.pageHead}>
        <div>
          <h1 className={`display ${list.pageTitle}`} lang="en">
            Journal Articles
          </h1>
          <p className={list.count} aria-live="polite">
            {terms.length ? `검색 결과 ${matches.length}편` : `전체 ${items.length}편`}
          </p>
        </div>
        <div className={styles.search}>
          <label htmlFor="pub-search" className="visually-hidden">
            논문 검색
          </label>
          <input
            id="pub-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="제목, 저자, 학술지로 검색"
            autoComplete="off"
          />
        </div>
      </div>

      {groups.length === 0 && (
        <p className={styles.empty}>
          ‘{query.trim()}’에 맞는 논문이 없습니다. 검색어를 줄이거나 다른 낱말로 찾아보세요.
        </p>
      )}

      {groups.map(([year, entries]) => (
        <Reveal as="section" key={year} className={list.group} aria-labelledby={`y${year}`}>
          <h2 id={`y${year}`} className={`display ${list.year}`}>
            {year}
          </h2>
          <ul className={list.list}>
            {entries.map((item) => (
              <PublicationItem key={item.id} item={item} />
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}
