import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Connexion } from "@/composants/Connexion";
import { sessionValide } from "@/serveur/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "L'usine : connexion" };

export default async function PageConnexion({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await sessionValide(await headers())) redirect("/");
  const p = await searchParams;
  const retour = typeof p.retour === "string" && /^\/(?!\/)[A-Za-z0-9/_?=&%.#-]*$/.test(p.retour) ? p.retour : "/";
  return <Connexion retour={retour} expire={p.expire === "1"} />;
}
