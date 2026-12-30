import type { NextConfig } from "next";

const cloudflareBuild = process.env.CF_BUILD === "1";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: !cloudflareBuild,
  partialPrefetching: !cloudflareBuild,
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
