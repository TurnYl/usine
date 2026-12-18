import type { NextConfig } from "next";

// Les en-têtes de sécurité et la CSP à nonce sont posés par src/proxy.ts (SEC-17), sur chaque réponse.
const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  typedRoutes: false,
};
export default config;
