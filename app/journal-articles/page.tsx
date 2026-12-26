import type { Metadata } from "next";
import publications from "@/data/publications.json";
import type { Publication } from "@/lib/types";
import { lab } from "@/data/site";
import PublicationBrowser from "./PublicationBrowser";

export const metadata: Metadata = {
  title: "Journal Articles",
  description: `충북대학교 ${lab.nameKo}의 학술지 논문 목록 (2004–현재).`,
};

export default function JournalArticlesPage() {
  return <PublicationBrowser items={publications as Publication[]} />;
}
