import type { Publication } from "./types";

type Parsed = Pick<Publication, "authors" | "title" | "venue" | "doi"> & { year: number | null };

/**
 * APA 형식 인용문 한 줄을 항목별로 나눈다. 완벽하지 않으므로 결과는 사람이 확인한다.
 * 예) 김경화, 신나리 (2026). 제목. 한국보육지원학회지, 22(1), 111-136. https://doi.org/10.xxxx
 */
export function parseCitation(raw: string): Parsed | null {
  let text = raw.replace(/\s+/g, " ").trim();
  if (!text) return null;

  let doi = "";
  const urlMatch = text.match(/https?:\/\/\S+\s*$/i);
  const bareMatch = text.match(/(?:doi:\s*)?(10\.\d{4,9}\/\S+)\s*$/i);
  if (urlMatch) {
    doi = urlMatch[0].trim();
    text = text.slice(0, urlMatch.index).trim();
  } else if (bareMatch) {
    doi = `https://doi.org/${bareMatch[1]}`;
    text = text.slice(0, bareMatch.index).trim();
  }

  const head = text.match(/^(.*?)\s*\((\d{4})\)\.?\s*(.*)$/);
  if (!head) return null;
  const [, authors, year, rest] = head;

  // 학술지 부분은 "…, 권(호), 쪽" 또는 "…, 권, 쪽"으로 끝난다고 보고, 그 앞의 마침표에서 제목을 끊는다.
  const tail = rest.match(/^(.*[.?!])\s+([^.?!]+,\s*\d+\s*(?:\(\s*[\d\-–]+\s*\))?,\s*[\d\s\-–]+)\.?$/);
  const title = (tail ? tail[1] : rest).trim().replace(/\.$/, "");
  const venue = tail ? tail[2].trim() : "";

  return { authors: authors.trim(), year: Number(year), title, venue, doi };
}
