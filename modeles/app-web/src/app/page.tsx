import { headers } from "next/headers";

// La lecture des en-têtes rend la page dynamique : le nonce de la CSP change à chaque requête.
export default async function Accueil() {
  await headers();
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Squelette</h1>
      <p>Remplacer cette page par le premier écran des maquettes.</p>
    </main>
  );
}
