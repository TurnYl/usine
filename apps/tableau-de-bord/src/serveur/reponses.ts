/** Réponses JSON communes : jamais de détail technique, jamais d'écho de l'entrée. */
export const nonAutorise = () => Response.json({ erreur: "non_autorise" }, { status: 401, headers: { "cache-control": "no-store" } });
export const interdit = () => Response.json({ erreur: "interdit" }, { status: 403 });
export const invalide = () => Response.json({ erreur: "invalide" }, { status: 400 });
export const json = (donnees: unknown) => Response.json(donnees, { headers: { "cache-control": "no-store" } });
