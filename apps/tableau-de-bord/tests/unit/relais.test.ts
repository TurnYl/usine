import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createPublicKey, randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CHEMIN_INGESTION, OBJET_RETIRE, validerDemande, verifierSignature } from "../../protocole/commun.mjs";
import { depuisCli, depuisEntreeHook } from "../../hooks/envoyer-evenement.mjs";

const racine = path.resolve(import.meta.dirname, "../..");
const RELAIS = path.join(racine, "relais", "relais.mjs");
const HOOK = path.join(racine, "hooks", "envoyer-evenement.mjs");

const PIEGES = [
  "Déployer avec AKIAIOSFODNN7EXAMPLE",
  "jeton ghp_aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789",
  "clé lin_api_aBcDeFgHiJkLmNoPqRsTuVwXyZ01234",
  "appel sk-ant-api03-aBcDeFgHiJkLmNoPqRsT",
  "session eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
  "-----BEGIN OPENSSH PRIVATE KEY----- b3BlbnNzaC1rZXktdjEAAAA",
  "DATABASE_URL=postgres://app:motdepasse@127.0.0.1/usine",
  "lancer psql -p 5432 --password=Sup3rS3cret",
  "password: hunter2",
  "chaîne Zx8Qp2Lm9Rt4Vb7Nc1Kd6Hs3Jf5Gw0Ye8Ua2Io4",
];

describe("liste blanche du hook et du relais (SEC-11)", () => {
  it("10 entrées piégées : aucun secret dans l'événement émis", () => {
    for (const objet of PIEGES) {
      const v = validerDemande(depuisCli({ type: "tache_demarree", agent: "chef-produit", session: randomUUID(), objet }));
      expect(v.ok).toBe(true);
      if (v.ok) expect(v.demande.objet).toBe(OBJET_RETIRE);
    }
  });
  it("l'entrée Claude Code n'est jamais recopiée : seul le nom d'outil passe", () => {
    const e = depuisEntreeHook(
      {
        hook_event_name: "PostToolUse",
        session_id: randomUUID(),
        tool_name: "Bash",
        tool_input: { command: "cat .env" },
        tool_response: { stdout: "BETTER_AUTH_SECRET=x" },
        transcript_path: "/home/dev/.claude/t.jsonl",
        cwd: "/home/dev/usine/projets/tableau-de-bord/design",
        agent_type: "directeur-technique",
      },
      undefined,
    );
    expect(e).toEqual({ type: "outil_utilise", agent: "directeur-technique", session: expect.any(String), outil: "Bash", projet: "tableau-de-bord" });
  });
  it("le relais refuse seq, kid, battement, tool_input et les champs inconnus", () => {
    const base = { type: "tache_demarree", agent: "chef-produit", session: randomUUID() };
    expect(validerDemande({ ...base, seq: 3 })).toEqual({ ok: false, motif: "champ_interdit" });
    expect(validerDemande({ ...base, kid: "x" })).toEqual({ ok: false, motif: "champ_interdit" });
    expect(validerDemande({ ...base, tool_input: {} })).toEqual({ ok: false, motif: "champ_interdit" });
    expect(validerDemande({ ...base, type: "battement" })).toEqual({ ok: false, motif: "champ_interdit" });
    expect(validerDemande({ ...base, titre: "x" })).toEqual({ ok: false, motif: "champ_inconnu" });
    expect(validerDemande({ ...base, pole: "Design" })).toEqual({ ok: false, motif: "pole" });
  });
});

describe("hook non bloquant et sans interpolation (SEC-13, SEC-14)", () => {
  it("relais absent : code 0 en moins de 2,5 s", () => {
    const debut = Date.now();
    const r = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ hook_event_name: "PostToolUse", tool_name: "Read", session_id: randomUUID(), agent_type: "chef-produit" }),
      env: { ...process.env, USINE_RELAIS_SOCKET: path.join(tmpdir(), `absent-${randomUUID()}.sock`), USINE_HOOK_JOURNAL: path.join(tmpdir(), "usine-hook-test.log") },
    });
    expect(r.status).toBe(0);
    expect(Date.now() - debut).toBeLessThan(2500);
  });
  it("tool_name = $(touch …) : aucun fichier créé, code 0", () => {
    const temoin = path.join(tmpdir(), `pwn-${randomUUID()}`);
    const r = spawnSync(process.execPath, [HOOK], {
      input: JSON.stringify({ hook_event_name: "PostToolUse", tool_name: `$(touch ${temoin})`, session_id: randomUUID(), agent_type: "chef-produit" }),
      env: { ...process.env, USINE_RELAIS_SOCKET: path.join(tmpdir(), "absent.sock"), USINE_HOOK_JOURNAL: path.join(tmpdir(), "usine-hook-test.log") },
    });
    expect(r.status).toBe(0);
    expect(existsSync(temoin)).toBe(false);
  });
});

describe.skipIf(process.platform === "win32")("relais (SEC-22, SEC-23, SEC-24)", () => {
  let dossier: string;
  let socket: string;
  let relais: ChildProcess;
  let serveur: Server;
  let port = 0;
  const recus: { corps: string; entetes: Record<string, string | string[] | undefined> }[] = [];
  let enPanne = false;

  beforeAll(async () => {
    dossier = mkdtempSync(path.join(tmpdir(), "usine-relais-"));
    socket = path.join(dossier, "r.sock");
    expect(spawnSync(process.execPath, [RELAIS, "init", "--dossier", dossier, "--kid", "poste-essai"]).status).toBe(0);
    serveur = createServer((req, res) => {
      let corps = "";
      req.on("data", (d) => (corps += d));
      req.on("end", () => {
        if (enPanne) {
          res.statusCode = 503;
          return res.end();
        }
        recus.push({ corps, entetes: req.headers });
        res.statusCode = 202;
        res.end("{}");
      });
    });
    await new Promise<void>((r) => serveur.listen(0, "127.0.0.1", () => r()));
    port = (serveur.address() as net.AddressInfo).port;
    relais = spawn(process.execPath, [RELAIS, "servir", "--demo", "--dossier", dossier, "--socket", socket, "--serveur", `http://127.0.0.1:${port}`], {
      stdio: "ignore",
    });
    for (let i = 0; i < 50 && !existsSync(socket); i++) await new Promise((r) => setTimeout(r, 100));
  });
  afterAll(() => {
    relais?.kill("SIGTERM");
    serveur?.close();
    rmSync(dossier, { recursive: true, force: true });
  });

  const parler = (ligne: string | Buffer) =>
    new Promise<{ ok: boolean; motif?: string; seq?: number }>((resolve) => {
      const c = net.createConnection(socket);
      let r = "";
      c.on("connect", () => c.write(ligne));
      c.on("data", (d) => (r += d));
      c.on("close", () => resolve(r ? JSON.parse(r) : { ok: false, motif: "ferme" }));
      c.on("error", () => resolve({ ok: false, motif: "erreur" }));
    });
  const attendreRecus = async (n: number) => {
    for (let i = 0; i < 100 && recus.filter((x) => !x.corps.includes('"battement"')).length < n; i++) await new Promise((r) => setTimeout(r, 50));
    return recus.filter((x) => !x.corps.includes('"battement"'));
  };

  it("la clé privée est en 0400, jamais dans la sortie", () => {
    const mode = readFileSync(path.join(dossier, "cle-privee")).length > 0 ? (spawnSync("stat", ["-c", "%a", path.join(dossier, "cle-privee")]).stdout.toString().trim()) : "";
    expect(mode).toBe("400");
  });

  it("corps de 9 Ko, JSON malformé, 10 000 champs, seq fourni : refus sans plantage", async () => {
    expect((await parler("x".repeat(9 * 1024) + "\n")).motif).toBe("taille");
    expect((await parler("{pas du json\n")).motif).toBe("json");
    const champs = Object.fromEntries(Array.from({ length: 10_000 }, (_, i) => [`c${i}`, 1]));
    expect((await parler(JSON.stringify(champs).slice(0, 8000) + "}\n")).ok).toBe(false);
    expect((await parler(JSON.stringify({ type: "tache_demarree", agent: "chef-produit", session: randomUUID(), seq: 1 }) + "\n")).motif).toBe("champ_interdit");
  });

  it("signe en Ed25519, pose seq croissant, retire un secret même si le hook est contourné", async () => {
    const session = randomUUID();
    const a = await parler(JSON.stringify({ type: "tache_demarree", agent: "chef-produit", session, objet: "voir ghp_aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789" }) + "\n");
    const b = await parler(JSON.stringify({ type: "outil_utilise", agent: "chef-produit", session, outil: "Read" }) + "\n");
    expect(a.ok && b.ok).toBe(true);
    expect(b.seq).toBe((a.seq ?? 0) + 1);
    const evts = await attendreRecus(2);
    const premier = evts[0]!;
    const corps = JSON.parse(premier.corps);
    expect(corps.objet).toBe(OBJET_RETIRE);
    const cle = createPublicKey(readFileSync(path.join(dossier, "cle-publique.pem")));
    const ok = verifierSignature(
      cle,
      {
        methode: "POST",
        chemin: CHEMIN_INGESTION,
        horodatage: String(premier.entetes["x-usine-horodatage"]),
        nonce: String(premier.entetes["x-usine-nonce"]),
        corps: premier.corps,
      },
      premier.entetes["x-usine-signature"],
    );
    expect(ok).toBe(true);
  });

  it("serveur absent : file sur disque, puis envoi dans l'ordre au retour", async () => {
    enPanne = true;
    const avant = (await attendreRecus(0)).length;
    const session = randomUUID();
    for (let i = 0; i < 3; i++) await parler(JSON.stringify({ type: "outil_utilise", agent: "auditeur-code", session, outil: "Read" }) + "\n");
    await new Promise((r) => setTimeout(r, 300));
    expect(readdirSync(path.join(dossier, "file")).length).toBeGreaterThanOrEqual(3);
    enPanne = false;
    const apres = await attendreRecus(avant + 3);
    const seqs = apres.slice(avant).map((x) => JSON.parse(x.corps).seq as number);
    expect([...seqs].sort((x, y) => x - y)).toEqual(seqs);
  }, 20_000);

  it("journal : chaque demande y est, refusées avec leur motif, sans objet", () => {
    const fichiers = readdirSync(path.join(dossier, "journal"));
    const texte = fichiers.map((f) => readFileSync(path.join(dossier, "journal", f), "utf8")).join("");
    expect(texte).toContain('"motif":"taille"');
    expect(texte).toContain('"resultat":"accepte"');
    expect(texte).not.toContain("ghp_");
    expect(texte).not.toContain("objet");
  });
});
