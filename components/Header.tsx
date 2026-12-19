"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "@/public/cbnu-logo.png";
import { lab } from "@/data/site";
import styles from "./Header.module.css";

const links = [
  { href: "/", label: "Home" },
  { href: "/publications/", label: "Publications" },
  { href: "/projects/", label: "Projects" },
];

export default function Header() {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""));

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <Image src={logo} alt="충북대학교" className={styles.logo} priority />
          <span className={styles.name}>{lab.nameKo}</span>
        </Link>
        <nav aria-label="주 메뉴">
          <ul className={styles.nav}>
            {links.map((link) => (
              <li key={link.href} className={link.href === "/" ? styles.home : undefined}>
                <Link
                  href={link.href}
                  className={styles.link}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
