import { describe, expect, it } from "vitest";
import { env } from "@/env";

describe("variables d'environnement", () => {
  it("refuse une URL invalide sans afficher sa valeur", () => {
    expect(() => env({ APP_URL: "pas-une-url-secrete" } as unknown as NodeJS.ProcessEnv)).toThrow(/APP_URL/);
    expect(() => env({ APP_URL: "pas-une-url-secrete" } as unknown as NodeJS.ProcessEnv)).not.toThrow(/secrete/);
  });
  it("accepte une configuration valide", () => {
    expect(env({ APP_URL: "http://localhost:3000" } as unknown as NodeJS.ProcessEnv).APP_URL).toBe("http://localhost:3000");
  });
});
