/** Démarrage du serveur : variables validées, purge quotidienne (SEC-12), surveillance des relais muets (SEC-30). */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { demarrerTaches } = await import("./serveur/taches");
  await demarrerTaches();
}
