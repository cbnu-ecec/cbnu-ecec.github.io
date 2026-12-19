"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import styles from "./Reveal.module.css";

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  [attr: string]: unknown;
};

/**
 * 스크롤해서 화면에 들어올 때 한 번 서서히 나타난다.
 * 처음부터 화면 안에 있는 내용과 '동작 줄이기' 설정을 켠 사용자에게는 적용하지 않는다.
 * 자바스크립트가 없어도 내용은 그대로 보인다.
 */
export default function Reveal({ as: Tag = "div", className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setHidden(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHidden(false);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`${styles.reveal} ${hidden ? styles.hidden : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
