import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // Local OneDrive dev uses `.next-local`; Vercel expects the default `.next`.
  ...(process.env.VERCEL ? {} : { distDir: ".next-local" }),
};

export default nextConfig;
