import type { Metadata } from "next";
import publications from "@/data/publications.json";
import type { Publication } from "@/lib/types";
import PublicationBrowser from "./PublicationBrowser";

export const metadata: Metadata = {
  title: "Publications",
  description: "충북대학교 영유아교육보육연구실의 학술지 논문 목록 (2004–현재).",
};

export default function PublicationsPage() {
  return <PublicationBrowser items={publications as Publication[]} />;
}
