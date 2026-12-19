// Lit un rapport JSON d'OWASP ZAP et échoue s'il contient une alerte haute (riskcode 3).
// Usage : node outils/zap-verdict.mjs zap.json
import { readFileSync } from "node:fs";

const rapport = JSON.parse(readFileSync(process.argv[2] ?? "zap.json", "utf8"));
const alertes = (rapport.site ?? []).flatMap((s) => s.alerts ?? []);
const parRisque = { 3: [], 2: [], 1: [], 0: [] };
for (const a of alertes) (parRisque[Number(a.riskcode)] ??= []).push(a.name ?? a.alert);
console.log(`ZAP : ${parRisque[3].length} haute(s), ${parRisque[2].length} moyenne(s), ${parRisque[1].length} basse(s).`);
for (const r of [3, 2]) for (const n of parRisque[r]) console.log(`  [${r === 3 ? "HAUTE" : "moyenne"}] ${n}`);
process.exit(parRisque[3].length > 0 ? 1 : 0);
