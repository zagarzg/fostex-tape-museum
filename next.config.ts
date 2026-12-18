import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // The badge would cover the transport keys. Errors still show.
  devIndicators: false,
};

export default nextConfig;
