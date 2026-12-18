// Création du compte unique d'Anthony (SEC-01), sous le compte de service du serveur, serveur arrêté si PGlite.
//   pnpm compte:creer <adresse-e-mail>
// Le mot de passe est demandé sans écho (ou lu dans USINE_MOT_DE_PASSE pour les tests automatisés).
// Le secret TOTP et les 10 codes de secours s'affichent UNE fois : à saisir dans l'application d'authentification.
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { base } from "@/db/client";
import { creerCompteUnique } from "@/serveur/compte";

function demander(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const ecrire = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput;
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(question)) ecrire.call(rl, s);
    };
    rl.question(question, (r) => {
      rl.close();
      process.stdout.write("\n");
      resolve(r);
    });
  });
}

const email = process.argv[2];
if (!email || !/^[^\s@]+@[^\s@]+$/.test(email)) {
  console.error("Usage : pnpm compte:creer <adresse-e-mail>");
  process.exit(1);
}
const motDePasse = process.env.USINE_MOT_DE_PASSE ?? (await demander("Mot de passe (12 caractères au moins) : "));
try {
  const r = await creerCompteUnique(await base(), email, motDePasse);
  const sortie = process.env.USINE_SORTIE_COMPTE;
  if (sortie) {
    // Réservé aux tests de bout en bout (données fictives) : fichier 0600 hors dépôt.
    writeFileSync(sortie, JSON.stringify(r), { mode: 0o600 });
    console.log("Compte de test créé.");
  } else {
    console.log("Compte créé. À saisir dans votre application d'authentification (affiché une seule fois) :");
    console.log(r.uri);
    console.log("Codes de secours (usage unique) :");
    for (const c of r.codesSecours) console.log("  " + c);
  }
  process.exit(0);
} catch (e) {
  console.error(e instanceof Error ? e.message : "Échec de la création du compte.");
  process.exit(1);
}
