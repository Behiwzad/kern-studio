import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  devIndicators: false,
  experimental: { useTypeScriptCli: false },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
