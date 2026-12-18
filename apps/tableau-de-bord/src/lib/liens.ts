/**
 * SEC-19 : liens reconstruits côté serveur depuis `reference`, jamais une URL venue d'un événement.
 * Préfixes possibles : https://github.com/<dépôt>/pull/<n> et https://linear.app/<espace>/issue/<CLÉ>-<n>.
 */
export interface Lien {
  /** Identifiant lisible : « PR n° 5 » ou « USI-15 ». */
  identifiant: string;
  source: "github" | "linear";
  url: string | null;
}

export function construireLien(reference: string, depots: readonly string[], espaceLinear: string): Lien | null {
  const gh = /^github:([A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100})#([1-9][0-9]{0,6})$/.exec(reference);
  if (gh) {
    const [, depot, n] = gh;
    const autorise = depots.includes(depot!);
    return {
      identifiant: `PR n° ${n}`,
      source: "github",
      url: autorise ? `https://github.com/${depot}/pull/${n}` : null,
    };
  }
  const li = /^linear:([A-Z][A-Z0-9]{1,9}-[1-9][0-9]{0,6})$/.exec(reference);
  if (li) {
    const [, cle] = li;
    return {
      identifiant: cle!,
      source: "linear",
      url: espaceLinear ? `https://linear.app/${espaceLinear}/issue/${cle}` : null,
    };
  }
  return null;
}

/** Dépôt d'une référence GitHub, pour le contrôle de liste blanche à l'ingestion. */
export function depotDe(reference: string): string | null {
  const gh = /^github:([^#]+)#/.exec(reference);
  return gh ? gh[1]! : null;
}
