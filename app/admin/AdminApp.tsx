"use client";

import { useEffect, useState } from "react";
import bundledPublications from "@/data/publications.json";
import bundledProjects from "@/data/projects.json";
import bundledAwards from "@/data/awards.json";
import { parseCitation } from "@/lib/citation";
import { GITHUB_REPO } from "@/lib/config";
import { connect, GitHubError, readJson, writeJson, type Auth } from "@/lib/github";
import styles from "./AdminApp.module.css";

type Item = { id: string; year: number } & Record<string, string | number>;
type Field = { key: string; label: string; hint?: string; optional?: boolean; long?: boolean };
type KindKey = "publications" | "projects" | "awards";

const KINDS: Record<
  KindKey,
  { label: string; unit: string; path: string; prefix: string; fields: Field[]; bundled: Item[] }
> = {
  publications: {
    label: "논문",
    unit: "편",
    path: "data/publications.json",
    prefix: "pub",
    bundled: bundledPublications as Item[],
    fields: [
      { key: "authors", label: "저자", hint: "예: 김경화, 신나리" },
      { key: "title", label: "제목", long: true },
      { key: "venue", label: "학술지, 권(호), 쪽", hint: "예: 한국보육지원학회지, 22(1), 111-136" },
      { key: "doi", label: "DOI 주소", hint: "예: https://doi.org/10.14698/…", optional: true },
    ],
  },
  projects: {
    label: "프로젝트",
    unit: "건",
    path: "data/projects.json",
    prefix: "prj",
    bundled: bundledProjects as Item[],
    fields: [
      { key: "title", label: "과제명", long: true },
      { key: "funder", label: "발주처", hint: "예: 보건복지부, 육아정책연구소", optional: true },
    ],
  },
  awards: {
    label: "수상",
    unit: "건",
    path: "data/awards.json",
    prefix: "awd",
    bundled: bundledAwards as Item[],
    fields: [{ key: "title", label: "수상 내용", long: true }],
  },
};
const KIND_KEYS = Object.keys(KINDS) as KindKey[];

type Loaded = Record<KindKey, { items: Item[]; sha: string; changes: number }>;
type Draft = { id: string | null; values: Record<string, string> };

const STORAGE_KEY = "ecec-admin";

/** 연도 내림차순. 같은 연도 안에서는 기존 순서를 지킨다(새 항목이 맨 위). */
const sortByYear = (items: Item[]) =>
  items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.year - a.item.year || a.i - b.i)
    .map((x) => x.item);

function describe(error: unknown) {
  if (error instanceof GitHubError) {
    if (error.status === 401) return "토큰이 올바르지 않거나 만료되었습니다. 새 토큰을 넣어 다시 연결하세요.";
    if (error.status === 403) return `권한이 없습니다. 토큰에 이 저장소의 Contents 쓰기 권한이 있는지 확인하세요. (${error.message})`;
    if (error.status === 404) return "저장소나 파일을 찾을 수 없습니다. 저장소 이름과 토큰 권한을 확인하세요.";
    if (error.status === 409) return "그 사이 다른 곳에서 파일이 바뀌었습니다. 페이지를 새로고침한 뒤 다시 수정하세요.";
    return `GitHub 오류 ${error.status}: ${error.message}`;
  }
  return "인터넷 연결을 확인한 뒤 다시 시도하세요.";
}

export default function AdminApp() {
  const [auth, setAuth] = useState<Auth | null>(null);
  const [practice, setPractice] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [kind, setKind] = useState<KindKey>("publications");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const [repoInput, setRepoInput] = useState(GITHUB_REPO);
  const [tokenInput, setTokenInput] = useState("");

  const totalChanges = loaded ? KIND_KEYS.reduce((n, k) => n + loaded[k].changes, 0) : 0;

  async function open(repo: string, token: string) {
    setBusy(true);
    setNotice(null);
    try {
      const nextAuth = await connect(repo.trim(), token.trim());
      const entries = await Promise.all(
        KIND_KEYS.map(async (k) => {
          const { data, sha } = await readJson<Item[]>(nextAuth, KINDS[k].path);
          return [k, { items: sortByYear(data), sha, changes: 0 }] as const;
        }),
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ repo: nextAuth.repo, token: nextAuth.token }));
      setAuth(nextAuth);
      setPractice(false);
      setLoaded(Object.fromEntries(entries) as Loaded);
    } catch (error) {
      setNotice({ tone: "error", text: describe(error) });
    } finally {
      setBusy(false);
    }
  }

  // 이 브라우저에 저장해 둔 연결 정보가 있으면 바로 연다.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const { repo, token } = JSON.parse(saved);
      if (repo && token) {
        setRepoInput(repo);
        void open(repo, token);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 저장하지 않은 변경이 있으면 창을 닫기 전에 한 번 묻는다.
  useEffect(() => {
    if (!totalChanges || practice) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [totalChanges, practice]);

  function startPractice() {
    setPractice(true);
    setNotice(null);
    setLoaded(
      Object.fromEntries(
        KIND_KEYS.map((k) => [k, { items: sortByYear(KINDS[k].bundled), sha: "", changes: 0 }]),
      ) as Loaded,
    );
  }

  function disconnect() {
    if (totalChanges && !practice && !confirm("저장하지 않은 변경이 사라집니다. 연결을 끊을까요?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
    setPractice(false);
    setLoaded(null);
    setDraft(null);
    setTokenInput("");
    setNotice(null);
  }

  function update(k: KindKey, items: Item[]) {
    setLoaded((prev) =>
      prev ? { ...prev, [k]: { ...prev[k], items: sortByYear(items), changes: prev[k].changes + 1 } } : prev,
    );
  }

  function startEdit(item?: Item) {
    const values: Record<string, string> = { year: String(item?.year ?? new Date().getFullYear()) };
    for (const field of KINDS[kind].fields) values[field.key] = String(item?.[field.key] ?? "");
    setDraft({ id: item?.id ?? null, values });
    setNotice(null);
  }

  function submitDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !loaded) return;
    const year = Number(draft.values.year);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) {
      setNotice({ tone: "error", text: "연도를 네 자리 숫자로 입력하세요. 예: 2026" });
      return;
    }
    const item: Item = { id: draft.id ?? `${KINDS[kind].prefix}-${Date.now().toString(36)}`, year };
    for (const field of KINDS[kind].fields) {
      let value = draft.values[field.key].replace(/\s+/g, " ").trim();
      if (!value && !field.optional) {
        setNotice({ tone: "error", text: `‘${field.label}’ 칸이 비어 있습니다.` });
        return;
      }
      if (field.key === "doi" && /^10\.\d{4,}\//.test(value)) value = `https://doi.org/${value}`;
      item[field.key] = value;
    }
    const items = loaded[kind].items;
    update(kind, draft.id ? items.map((x) => (x.id === draft.id ? item : x)) : [item, ...items]);
    setDraft(null);
    setNotice(null);
  }

  function remove(item: Item) {
    if (!loaded || !confirm(`이 항목을 지울까요?\n\n${item.title}`)) return;
    update(kind, loaded[kind].items.filter((x) => x.id !== item.id));
    if (draft?.id === item.id) setDraft(null);
  }

  function fillFromCitation(text: string) {
    const parsed = parseCitation(text);
    if (!parsed) {
      setNotice({ tone: "error", text: "인용문을 나누지 못했습니다. ‘저자 (연도). 제목. 학술지, 권(호), 쪽.’ 형식인지 확인하거나 칸에 직접 입력하세요." });
      return;
    }
    setDraft((prev) =>
      prev && {
        ...prev,
        values: {
          ...prev.values,
          year: String(parsed.year ?? prev.values.year),
          authors: parsed.authors,
          title: parsed.title,
          venue: parsed.venue,
          doi: parsed.doi,
        },
      },
    );
    setNotice({ tone: "ok", text: "인용문을 칸에 나눠 넣었습니다. 내용이 맞는지 확인한 뒤 ‘목록에 넣기’를 누르세요." });
  }

  async function publish() {
    if (!auth || !loaded) return;
    setBusy(true);
    setNotice(null);
    try {
      let next = loaded;
      for (const k of KIND_KEYS) {
        if (!next[k].changes) continue;
        const sha = await writeJson(auth, KINDS[k].path, next[k].items, next[k].sha, `${KINDS[k].label} 목록 수정`);
        next = { ...next, [k]: { ...next[k], sha, changes: 0 } };
        setLoaded(next);
      }
      setNotice({ tone: "ok", text: "저장했습니다. 1~2분 뒤 사이트에 반영됩니다." });
    } catch (error) {
      setNotice({ tone: "error", text: describe(error) });
    } finally {
      setBusy(false);
    }
  }

  /* ---------- 연결 전 화면 ---------- */
  if (!loaded) {
    return (
      <div className={`container ${styles.page}`}>
        <h1 className={styles.h1}>관리</h1>
        <p className={styles.lede}>
          논문, 프로젝트, 수상 목록을 고치는 곳입니다. 처음 한 번만 GitHub 토큰을 넣으면 이 브라우저가 기억합니다.
        </p>
        <form
          className={styles.connect}
          onSubmit={(e) => {
            e.preventDefault();
            void open(repoInput, tokenInput);
          }}
        >
          <label>
            <span>저장소</span>
            <input
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="계정이름/저장소이름"
              autoComplete="off"
              spellCheck={false}
              required
            />
          </label>
          <label>
            <span>GitHub 토큰</span>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="github_pat_…"
              autoComplete="off"
              required
            />
          </label>
          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? "연결하는 중…" : "연결"}
            </button>
            <button type="button" className={styles.ghost} onClick={startPractice} disabled={busy}>
              연결 없이 연습해 보기
            </button>
          </div>
        </form>
        {notice && <p className={styles[notice.tone]} role="status">{notice.text}</p>}
      </div>
    );
  }

  /* ---------- 편집 화면 ---------- */
  const spec = KINDS[kind];
  const current = loaded[kind];
  const terms = filter.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = terms.length
    ? current.items.filter((item) => {
        const text = Object.values(item).join(" ").toLowerCase();
        return terms.every((t) => text.includes(t));
      })
    : current.items;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.top}>
        <h1 className={styles.h1}>관리</h1>
        <p className={styles.where}>
          {practice ? "연습 중 (저장되지 않음)" : auth?.repo}
          <button type="button" className={styles.textButton} onClick={disconnect}>
            {practice ? "연습 끝내기" : "연결 끊기"}
          </button>
        </p>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="목록 종류">
        {KIND_KEYS.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === kind}
            className={styles.tab}
            onClick={() => {
              setKind(k);
              setDraft(null);
              setFilter("");
            }}
          >
            {KINDS[k].label} <span>{loaded[k].items.length}</span>
          </button>
        ))}
      </div>

      <div className={styles.saveBar}>
        <p>
          {practice
            ? "연습 모드에서는 고친 내용이 사이트에 반영되지 않습니다."
            : totalChanges
              ? `아직 사이트에 반영하지 않은 변경이 ${totalChanges}건 있습니다.`
              : "모든 변경이 반영되어 있습니다."}
        </p>
        <button type="button" className={styles.primary} onClick={publish} disabled={busy || practice || !totalChanges}>
          {busy ? "저장하는 중…" : "사이트에 반영"}
        </button>
      </div>

      {notice && <p className={styles[notice.tone]} role="status">{notice.text}</p>}

      {draft ? (
        <form className={styles.editor} onSubmit={submitDraft}>
          <h2 className={styles.h2}>{draft.id ? `${spec.label} 수정` : `새 ${spec.label}`}</h2>

          {kind === "publications" && !draft.id && <CitationPaste onFill={fillFromCitation} />}

          <label className={styles.narrow}>
            <span>연도</span>
            <input
              inputMode="numeric"
              value={draft.values.year}
              onChange={(e) => setDraft({ ...draft, values: { ...draft.values, year: e.target.value } })}
            />
          </label>
          {spec.fields.map((field) => (
            <label key={field.key}>
              <span>
                {field.label}
                {field.optional && <em> (없으면 비워 둠)</em>}
              </span>
              {field.long ? (
                <textarea
                  rows={2}
                  value={draft.values[field.key]}
                  onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [field.key]: e.target.value } })}
                />
              ) : (
                <input
                  value={draft.values[field.key]}
                  placeholder={field.hint}
                  onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [field.key]: e.target.value } })}
                />
              )}
            </label>
          ))}
          <div className={styles.actions}>
            <button type="submit" className={styles.primary}>
              {draft.id ? "수정 내용 적용" : "목록에 넣기"}
            </button>
            <button type="button" className={styles.ghost} onClick={() => setDraft(null)}>
              취소
            </button>
          </div>
        </form>
      ) : (
        <div className={styles.toolbar}>
          <button type="button" className={styles.primary} onClick={() => startEdit()}>
            새 {spec.label} 추가
          </button>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`${spec.label} 목록에서 찾기`}
            aria-label={`${spec.label} 목록에서 찾기`}
          />
        </div>
      )}

      <ul className={styles.rows}>
        {visible.map((item) => (
          <li key={item.id} className={styles.row}>
            <span className={styles.rowYear}>{item.year}</span>
            <div className={styles.rowBody}>
              <p className={styles.rowTitle}>{item.title}</p>
              <p className={styles.rowMeta}>
                {spec.fields
                  .filter((f) => f.key !== "title" && item[f.key])
                  .map((f) => item[f.key])
                  .join(" / ")}
              </p>
            </div>
            <div className={styles.rowActions}>
              <button type="button" className={styles.textButton} onClick={() => { startEdit(item); window.scrollTo({ top: 0 }); }}>
                수정
              </button>
              <button type="button" className={styles.textButton} onClick={() => remove(item)}>
                삭제
              </button>
            </div>
          </li>
        ))}
        {visible.length === 0 && <li className={styles.none}>찾는 항목이 없습니다.</li>}
      </ul>
    </div>
  );
}

function CitationPaste({ onFill }: { onFill: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <div className={styles.paste}>
      <label>
        <span>인용문 붙여넣기 (APA 형식 한 줄을 넣으면 아래 칸을 채워 줍니다)</span>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="김경화, 신나리 (2026). 영아-교사 애착 Q-set의 항목 개발 및 준거 점수 산출 연구. 한국보육지원학회지, 22(1), 111-136. https://doi.org/10.14698/jkcce.2026.22.01.111"
        />
      </label>
      <button type="button" className={styles.ghost} onClick={() => onFill(text)} disabled={!text.trim()}>
        칸 채우기
      </button>
    </div>
  );
}
