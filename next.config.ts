import type { NextConfig } from "next";
import { FAVICON_PATH, appIconPath } from "./lib/brand-mark";

// Hosts other than localhost that may load dev resources, such as this
// machine's LAN address when testing from a phone. Comma-separated.
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  typedRoutes: true,
  allowedDevOrigins,
  // Before the files: Next.js keeps this address for a file it cannot generate.
  rewrites: async () => ({
    beforeFiles: [{ source: FAVICON_PATH, destination: appIconPath("tab") }],
  }),
};

export default nextConfig;
