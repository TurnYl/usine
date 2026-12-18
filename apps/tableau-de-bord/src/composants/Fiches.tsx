"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { heure, nombre } from "@/lib/format";
import { POLES_CIRCUIT } from "@/lib/projets";
import type { EtatsAgents, EvenementVu, ValidationVue } from "@/lib/types";
import { AGENTS, IDS_AGENTS, LIBELLES_ETAT, LIBELLES_SUSPECT, type AgentId } from "@/lib/usine";
import { POSTES } from "@/scene/donnees";
import { placer } from "@/scene/placement";
import { Glyphe, LienDemande, regrouper, resumeOutils, titreDemande } from "./Panneaux";

/** Dialogue modal natif : focus piégé, Échap, clic sur le voile ; le focus revient au déclencheur. */
function Dialogue({ titreId, onFermer, children }: { titreId: string; onFermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    d?.querySelector<HTMLElement>(`#${titreId}`)?.focus();
  }, [titreId]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titreId}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onFermer();
      }}
    >
      <div className="fiche">{children}</div>
    </dialog>
  );
}

function useLecture<T>(url: string | null, version: number) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [etat, setEtat] = useState<"chargement" | "pret" | "erreur" | "inconnu">("chargement");
  const lire = useCallback(async () => {
    if (!url) return;
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (r.status === 404) return setEtat("inconnu");
      if (!r.ok) throw new Error("lecture");
      setDonnees((await r.json()) as T);
      setEtat("pret");
    } catch {
      setEtat("erreur");
    }
  }, [url]);
  useEffect(() => {
    const id = setTimeout(() => void lire(), 0);
    return () => clearTimeout(id);
  }, [lire, version]);
  return { donnees, etat, lire };
}

interface FicheAgentDonnees {
  actions: EvenementVu[];
  tokens: { projet: string | null; jour: number; semaine: number }[];
}

const LIBELLE_ACTION: Record<string, string> = {
  tache_demarree: "Tâche démarrée",
  tache_terminee: "Tâche terminée",
  livrable_produit: "Livrable",
  veto: "Veto ou renvoi",
  lecon_ecrite: "Leçon écrite",
  procedure_ecrite: "Procédure écrite",
  validation_demandee: "Validation demandée",
  validation_resolue: "Validation réglée",
  blocage: "Blocage",
  tokens: "Tokens",
};

interface PropsFicheAgent {
  agent: string;
  etats: EtatsAgents;
  validations: ValidationVue[];
  version: number;
  onFermer: () => void;
  onVoirFil: (a: AgentId) => void;
  onOuvrirProjet: (p: string) => void;
}

/** Fiche agent (§ 3), exigence explicite d'Anthony : tâche en cours, 10 dernières actions, tokens. */
export function FicheAgent({ agent, etats, validations, version, onFermer, onVoirFil, onOuvrirProjet }: PropsFicheAgent) {
  const connu = (IDS_AGENTS as string[]).includes(agent);
  const { donnees, etat, lire } = useLecture<FicheAgentDonnees>(connu ? `/api/agents/${agent}` : null, version);
  const etatAvant = useRef<string | null>(null);
  const [changeA, setChangeA] = useState<string | null>(null);
  const e = connu ? etats[agent as AgentId] : null;
  useEffect(() => {
    if (!e) return;
    const cle = `${e.etat}|${e.depuis}`;
    if (etatAvant.current && etatAvant.current !== cle && e.changeLe) {
      const id = setTimeout(() => setChangeA(e.changeLe), 0);
      etatAvant.current = cle;
      return () => clearTimeout(id);
    }
    etatAvant.current = cle;
  }, [e]);

  if (!e) {
    return (
      <Dialogue titreId="t-fiche" onFermer={onFermer}>
        <h2 id="t-fiche" tabIndex={-1}>
          Agent inconnu
        </h2>
        <p>Cet agent n&apos;est plus déclaré dans l&apos;usine.</p>
        <button type="button" className="bouton" onClick={onFermer}>
          Fermer la fiche
        </button>
      </Dialogue>
    );
  }
  const id = agent as AgentId;
  const pa = placer(etats, validations).agents.find((p) => p.agent === id);
  const demande = validations.find((v) => v.statut === "attente" && e.demandes.includes(v.reference));
  const jour = donnees?.tokens.reduce((s, t) => s + t.jour, 0) ?? 0;
  const semaine = donnees?.tokens.reduce((s, t) => s + t.semaine, 0) ?? 0;
  const pose = pa?.pose ?? "pose-cantine";
  return (
    <Dialogue titreId="t-fiche" onFermer={onFermer}>
      <div className="fiche-tete">
        <svg className="portrait" viewBox="-12 -40 24 46" width="72" height="138" aria-hidden="true" data-agent={id} data-pose={pa?.dataPose ?? "cantine"}>
          <g className="agent-portrait" data-agent={id} data-pose={pa?.dataPose ?? "cantine"}>
            <use href={`#${pose}`} />
            <g className="tete">
              {POSTES[id].accessoires.map((acc) => (
                <use key={acc} className={acc.startsWith("visage") ? "visage" : undefined} href={`#${acc}`} />
              ))}
            </g>
          </g>
        </svg>
        <div>
          <h2 id="t-fiche" tabIndex={-1}>
            {id}
          </h2>
          <p>{AGENTS.find((a) => a.id === id)?.pole}</p>
        </div>
      </div>
      <div role="status" className="cache">
        {changeA ? `État changé à ${heure(changeA)} : ${e.etat ? LIBELLES_ETAT[e.etat] : ""}.` : ""}
      </div>
      <dl>
        <dt>État</dt>
        <dd>
          {e.etat ? (
            <>
              <Glyphe etat={e.etat} />
              {`${LIBELLES_ETAT[e.etat]}${e.depuis ? `, depuis ${heure(e.depuis)}` : ""}`}
              {changeA ? <span className="change">{`Changé à ${heure(changeA)}`}</span> : null}
            </>
          ) : (
            "Pas encore pointé"
          )}
        </dd>
        <dt>Où</dt>
        <dd>{pa?.ou ?? (e.etat ? "Hors de la scène (file ou cantine pleine)" : "Pas encore arrivé")}</dd>
        <dt>Tâche en cours</dt>
        <dd>{e.tache ?? (e.etat === "repos" ? `Au repos${e.depuis ? ` depuis ${heure(e.depuis)}` : ""}. Rien à signaler.` : "Aucune tâche déclarée")}</dd>
        {e.etat === "bloque" ? (
          <>
            <dt>Raison du blocage</dt>
            <dd>{e.raison ?? "Non précisée"}</dd>
          </>
        ) : null}
        {demande ? (
          <>
            <dt>Demande</dt>
            <dd>
              {`${titreDemande(demande)}. `}
              <LienDemande lien={demande.lien} reference={demande.reference} />
            </dd>
          </>
        ) : null}
        {e.suspect ? (
          <>
            <dt>Dernier événement</dt>
            <dd className="marque-texte">{`Suspect : ${LIBELLES_SUSPECT[e.suspect]}.`}</dd>
          </>
        ) : null}
        <dt>Projet</dt>
        <dd>
          {e.projet ? (
            <button type="button" className="qui" onClick={() => onOuvrirProjet(e.projet!)}>
              {e.projet}
            </button>
          ) : (
            "Aucun"
          )}
        </dd>
        <dt>Tokens</dt>
        <dd>{donnees ? `Aujourd'hui : ${nombre(jour)} tokens. 7 derniers jours : ${nombre(semaine)} tokens.` : "…"}</dd>
      </dl>
      {donnees && donnees.tokens.length > 1 ? (
        <table className="petit-tableau">
          <caption>Tokens par projet</caption>
          <thead>
            <tr>
              <th scope="col">Projet</th>
              <th scope="col">Aujourd&apos;hui</th>
              <th scope="col">7 jours</th>
            </tr>
          </thead>
          <tbody>
            {donnees.tokens.map((t) => (
              <tr key={t.projet ?? "aucun"}>
                <th scope="row">{t.projet ?? "sans projet"}</th>
                <td>{`${nombre(t.jour)} tokens`}</td>
                <td>{`${nombre(t.semaine)} tokens`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <h3>Dernières actions</h3>
      {etat === "chargement" ? <p className="aide">Lecture du carnet de l&apos;agent…</p> : null}
      {etat === "erreur" ? (
        <div className="erreur-bloc">
          <p>Impossible de lire les dernières actions.</p>
          <button type="button" className="bouton" onClick={() => void lire()}>
            Réessayer
          </button>
        </div>
      ) : null}
      {etat === "pret" && donnees?.actions.length === 0 ? <p>Aucune action aujourd&apos;hui.</p> : null}
      {donnees && donnees.actions.length > 0 ? (
        <ol className="actions">
          {regrouper(donnees.actions).map((l) => (
            <li key={l.cle} className={l.principal.suspect ? "suspect" : undefined}>
              <time dateTime={l.principal.horodatage}>{heure(l.principal.horodatage)}</time>
              <strong>{l.principal.type === "outil_utilise" ? "Outils" : LIBELLE_ACTION[l.principal.type]}</strong>
              {l.principal.type === "outil_utilise" ? ` : ${resumeOutils(l.groupe)}` : l.principal.objet ? ` : ${l.principal.objet}` : ""}
              {l.principal.suspect ? <span className="raison marque-texte">{`Suspect : ${LIBELLES_SUSPECT[l.principal.suspect]}.`}</span> : null}
            </li>
          ))}
        </ol>
      ) : null}
      <div className="fiche-pied">
        <a
          href={`/?agent=${id}#fil`}
          onClick={(ev) => {
            ev.preventDefault();
            onVoirFil(id);
          }}
        >
          Voir tout dans le fil
        </a>
        <button type="button" className="bouton" onClick={onFermer}>
          Fermer la fiche
        </button>
      </div>
    </Dialogue>
  );
}

interface FicheProjetDonnees {
  projet: string;
  etapes: { pole: string; atteinteLe: string }[];
  tokens: { agent: AgentId; jour: number; total: number }[];
  validations: ValidationVue[];
}

export function FicheProjet({ projet, version, onFermer }: { projet: string; version: number; onFermer: () => void }) {
  const { donnees, etat, lire } = useLecture<FicheProjetDonnees>(`/api/projets/${encodeURIComponent(projet)}`, version);
  const derniere = donnees?.etapes[donnees.etapes.length - 1];
  return (
    <Dialogue titreId="t-fiche-projet" onFermer={onFermer}>
      <h2 id="t-fiche-projet" tabIndex={-1}>
        {projet}
      </h2>
      {etat === "chargement" ? <p className="aide">Lecture du dossier du projet…</p> : null}
      {etat === "erreur" || etat === "inconnu" ? (
        <div className="erreur-bloc">
          <p>Impossible de lire ce projet.</p>
          <button type="button" className="bouton" onClick={() => void lire()}>
            Réessayer
          </button>
        </div>
      ) : null}
      {donnees ? (
        <>
          <p>{derniere ? `Étape : ${POLES_CIRCUIT.indexOf(derniere.pole as never) + 1} ${derniere.pole}, depuis ${heure(derniere.atteinteLe)}` : "Pas encore entré dans le circuit."}</p>
          <ol className="frise">
            {POLES_CIRCUIT.map((pole, i) => {
              const franchie = donnees.etapes.find((x) => x.pole === pole);
              const enCours = derniere?.pole === pole;
              return (
                <li key={pole} className={enCours ? "en-cours" : franchie ? "franchie" : "a-venir"} aria-current={enCours ? "step" : undefined}>
                  {`${i + 1} ${pole}${franchie ? `, ${enCours ? "en cours depuis" : "atteinte le"} ${heure(franchie.atteinteLe)}` : ", à venir"}`}
                </li>
              );
            })}
          </ol>
          <h3>Tokens par agent</h3>
          {donnees.tokens.length === 0 ? (
            <p>Aucun token déclaré.</p>
          ) : (
            <table className="petit-tableau">
              <thead>
                <tr>
                  <th scope="col">Agent</th>
                  <th scope="col">Aujourd&apos;hui</th>
                  <th scope="col">Sur le projet</th>
                </tr>
              </thead>
              <tbody>
                {donnees.tokens.map((t) => (
                  <tr key={t.agent}>
                    <th scope="row">{t.agent}</th>
                    <td>{`${nombre(t.jour)} tokens`}</td>
                    <td>{`${nombre(t.total)} tokens`}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td>{`${nombre(donnees.tokens.reduce((s, t) => s + t.jour, 0))} tokens`}</td>
                  <td>{`${nombre(donnees.tokens.reduce((s, t) => s + t.total, 0))} tokens`}</td>
                </tr>
              </tfoot>
            </table>
          )}
          <h3>Demandes liées</h3>
          {donnees.validations.length === 0 ? <p>Aucune demande en attente.</p> : null}
          <ul>
            {donnees.validations.map((v) => (
              <li key={v.id}>
                <LienDemande lien={v.lien} reference={v.reference} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <div className="fiche-pied">
        <button type="button" className="bouton" onClick={onFermer}>
          Fermer la fiche
        </button>
      </div>
    </Dialogue>
  );
}
