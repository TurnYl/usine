// Purge manuelle (SEC-12). Le serveur purge aussi tout seul chaque jour (instrumentation.ts).
// Avec PGlite, lancer ce script serveur arrêté (un seul processus peut ouvrir le dossier).
import { base } from "@/db/client";
import { purger } from "@/serveur/purge";

await purger(await base());
console.log("Purge faite : plus de 90 jours effacés, nonces de plus de 15 min effacés.");
process.exit(0);
