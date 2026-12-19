import type { NextConfig } from "next";

// Les en-têtes de sécurité et la CSP à nonce sont posés par src/proxy.ts, sur chaque réponse.
const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
};
export default config;
