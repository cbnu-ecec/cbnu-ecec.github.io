export type Publication = {
  id: string;
  year: number;
  authors: string;
  title: string;
  /** 학술지명, 권(호), 쪽 */
  venue: string;
  doi: string;
};

export type Project = {
  id: string;
  year: number;
  title: string;
  /** 발주처 */
  funder: string;
};

export type Award = {
  id: string;
  year: number;
  title: string;
};

/** 연도 내림차순으로 묶는다. 같은 연도 안에서는 파일에 적힌 순서를 유지한다. */
export function groupByYear<T extends { year: number }>(items: T[]): [number, T[]][] {
  const map = new Map<number, T[]>();
  for (const item of items) {
    const list = map.get(item.year);
    if (list) list.push(item);
    else map.set(item.year, [item]);
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]);
}
