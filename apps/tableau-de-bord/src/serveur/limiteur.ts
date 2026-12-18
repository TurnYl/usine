/**
 * Limites de débit en mémoire (SEC-15, SEC-29). Le serveur v1 est un seul processus : une mémoire locale suffit.
 * Fenêtre glissante : on garde les instants acceptés de chaque clé.
 */
export class FenetreGlissante {
  private readonly instants = new Map<string, number[]>();
  constructor(
    private readonly dureeMs: number,
    private readonly max: number,
  ) {}

  /** Vrai si l'appel est accepté (et compté). */
  accepter(cle: string, maintenant: number): boolean {
    const debut = maintenant - this.dureeMs;
    const liste = (this.instants.get(cle) ?? []).filter((t) => t > debut);
    if (liste.length >= this.max) {
      this.instants.set(cle, liste);
      return false;
    }
    liste.push(maintenant);
    this.instants.set(cle, liste);
    return true;
  }

  /** Vrai si la limite est atteinte, sans compter l'appel. */
  atteint(cle: string, maintenant: number): boolean {
    const debut = maintenant - this.dureeMs;
    return (this.instants.get(cle) ?? []).filter((t) => t > debut).length >= this.max;
  }

  vider(): void {
    this.instants.clear();
  }
}

/** Seau à jetons : débit moyen et rafale (SEC-15 : 300/min, rafale 60). */
export class Seau {
  private readonly etats = new Map<string, { jetons: number; dernier: number }>();
  constructor(
    private readonly capacite: number,
    private readonly parMinute: number,
  ) {}

  accepter(cle: string, maintenant: number): boolean {
    const e = this.etats.get(cle) ?? { jetons: this.capacite, dernier: maintenant };
    const ecoule = Math.max(0, maintenant - e.dernier);
    e.jetons = Math.min(this.capacite, e.jetons + (ecoule * this.parMinute) / 60_000);
    e.dernier = maintenant;
    if (e.jetons < 1) {
      this.etats.set(cle, e);
      return false;
    }
    e.jetons -= 1;
    this.etats.set(cle, e);
    return true;
  }

  vider(): void {
    this.etats.clear();
  }
}
