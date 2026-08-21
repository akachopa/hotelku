import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@neraca/shared",
    "@neraca/database",
    "@neraca/accounting",
    "@neraca/ai",
    "@neraca/imports",
    "@neraca/auth",
    "@neraca/storage",
    "@neraca/audit",
    "@neraca/notifications",
    "@neraca/ui",
  ],
  serverExternalPackages: ["@electric-sql/pglite", "postgres", "exceljs"],
};

export default nextConfig;
