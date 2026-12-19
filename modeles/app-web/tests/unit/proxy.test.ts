import { describe, expect, it } from "vitest";
import { construireCsp } from "@/proxy";

describe("CSP", () => {
  it("n'autorise ni script en ligne ni domaine tiers en production", () => {
    const csp = construireCsp("abc", false);
    expect(csp).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
  });
});
