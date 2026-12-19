/** Démarrage du serveur : refuser de démarrer si une variable d'environnement est invalide. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { env } = await import("./env");
  env();
}
