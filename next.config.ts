import type { NextConfig } from "next";

// Hosts other than localhost that may load dev resources, such as this
// machine's LAN address when testing from a phone. Comma-separated.
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  typedRoutes: true,
  allowedDevOrigins,
};

export default nextConfig;
