import type { NextConfig } from "next";

// GitHub Pages용 정적 내보내기. `계정.github.io` 저장소면 basePath가 필요 없고,
// `계정.github.io/저장소` 형태로 올릴 때만 NEXT_PUBLIC_BASE_PATH=/저장소 를 지정한다.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
};

export default nextConfig;
