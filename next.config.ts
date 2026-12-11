import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // the third room was renamed: keep links to its old address working
  async redirects() {
    return [{ source: "/head-of-product", destination: "/ai-platform", permanent: true }];
  },
};

export default nextConfig;
