import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Usine } from "@/composants/Usine";
import { sessionValide } from "@/serveur/auth";

export const dynamic = "force-dynamic";

/** Vue principale. SEC-04 : la session est revérifiée ici, pas seulement dans le proxy. */
export default async function Accueil() {
  if (!(await sessionValide(await headers()))) redirect("/connexion");
  return <Usine />;
}
