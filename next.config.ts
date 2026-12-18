import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  trailingSlash: true,
  images: { unoptimized: true },
  // The badge would cover the transport keys. Errors still show.
  devIndicators: false,
};

export default nextConfig;
