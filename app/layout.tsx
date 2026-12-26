import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { lab } from "@/data/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: `${lab.nameKo} | ${lab.affiliationKo}`,
    template: `%s | ${lab.nameKo}`,
  },
  description:
    `${lab.affiliationKo} ${lab.nameKo}. 영유아의 애착, 놀이, 또래관계, 자기조절과 유아교육·보육 정책을 연구합니다. ${lab.nameEn}, Chungbuk National University.`,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: lab.nameKo,
    images: ["/hero.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
