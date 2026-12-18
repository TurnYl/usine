"use client";

import { Fragment, useEffect, useState } from "react";
import { duree, heure, nombre } from "@/lib/format";
import type { Lien } from "@/lib/liens";
import type { Anomalie, EtatsAgents, EvenementVu, ProjetVu, ValidationVue } from "@/lib/types";
import { AGENTS, LIBELLES_ANOMALIE, LIBELLES_ETAT, LIBELLES_SUSPECT, POLES, type AgentId, type Etat } from "@/lib/usine";
import { NUMERO_ETAPE } from "@/scene/donnees";
import { identifiantDemande } from "@/scene/placement";

export function Glyphe({ etat }: { etat: Etat | null }) {
  if (!etat) return null;
  return <span className={`g g-${etat}`} aria-hidden="true" />;
}

/** Minuterie d'affichage : « Attend depuis » et « changé à » se mettent à jour chaque minute, sans annonce. */
export function useMaintenant(pasMs = 60_000): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setT(Date.now()), pasMs);
    return () => clearInterval(id);
  }, [pasMs]);
  return t;
}

const GROUPES: Record<string, string> = {
  Direction: "Direction, tour de contrôle",
  Produit: "1 Produit",
  Design: "2 Design",
  Ingénierie: "3 Ingénierie",
  Sécurité: "4 Sécurité",
  Qualité: "5 Qualité",
  "Mise en ligne": "6 Mise en ligne",
};

// ---------- Pointeuse (§ 4) ----------
interface PropsPointeuse {
  etats: EtatsAgents;
  chargement: boolean;
  erreur: boolean;
  etatDe: string | null;
  onOuvrir: (a: AgentId, el: HTMLElement) => void;
  onRepere: (a: AgentId | null) => void;
  onReessayer: () => void;
}

export function Pointeuse({ etats, chargement, erreur, etatDe, onOuvrir, onRepere, onReessayer }: PropsPointeuse) {
  const maintenant = useMaintenant();
  const pointes = AGENTS.filter((a) => etats[a.id].etat).length;
  return (
    <section className="panneau" aria-labelledby="t-pointeuse" id="pointeuse" tabIndex={-1}>
      <h2 id="t-pointeuse">Pointeuse</h2>
      {chargement ? (
        <div className="etat-bloc">
          <p>{`Les agents pointent : ${pointes} sur ${AGENTS.length}.`}</p>
          <div className="casier" role="progressbar" aria-valuemin={0} aria-valuemax={AGENTS.length} aria-valuenow={pointes} aria-label="Agents qui ont pointé">
            {AGENTS.map((a) => (
              <span key={a.id} className={etats[a.id].etat ? "ok" : undefined} />
            ))}
          </div>
        </div>
      ) : null}
      {erreur ? (
        <div className="erreur-bloc">
          <p>{`Impossible de lire la pointeuse.${etatDe ? ` Dernière lecture réussie : ${heure(etatDe)}.` : ""}`}</p>
          <button type="button" className="bouton" onClick={onReessayer}>
            Réessayer
          </button>
        </div>
      ) : null}
      {!chargement && pointes === 0 && !erreur ? <p className="aide">Aucun agent n&apos;a encore pointé. Ils apparaissent ici dès leur premier événement.</p> : null}
      <div className="table-defile">
        <table className="pointeuse">
          <caption>
            {`${AGENTS.length} agents, état ${etatDe ? `de ${heure(etatDe)}` : `à ${heure(new Date(maintenant))}`}. Le nom ouvre la fiche et montre l'agent dans la scène.`}
          </caption>
          <thead>
            <tr>
              <th scope="col">Agent</th>
              <th scope="col">État</th>
              <th scope="col">Tâche</th>
              <th scope="col">Projet</th>
              <th scope="col">Depuis</th>
            </tr>
          </thead>
          {POLES.map((pole) => (
            <tbody key={pole}>
              <tr className="groupe">
                <th colSpan={5} scope="colgroup">
                  {GROUPES[pole]}
                </th>
              </tr>
              {AGENTS.filter((a) => a.pole === pole).map((a) => {
                const e = etats[a.id];
                const recent = e.changeLe && maintenant - Date.parse(e.changeLe) < 10 * 60_000;
                return (
                  <tr key={a.id} id={`ligne-${a.id}`} className={etatDe ? "perime" : undefined}>
                    <th scope="row">
                      <button
                        type="button"
                        className="qui"
                        onClick={(ev) => onOuvrir(a.id, ev.currentTarget)}
                        onMouseEnter={() => onRepere(a.id)}
                        onMouseLeave={() => onRepere(null)}
                        onFocus={() => onRepere(a.id)}
                        onBlur={() => onRepere(null)}
                      >
                        {a.id}
                      </button>
                    </th>
                    <td className="etat-c">
                      {e.etat ? (
                        <>
                          <Glyphe etat={e.etat} />
                          {LIBELLES_ETAT[e.etat]}
                          {e.suspect ? <span className="marque-texte"> (suspect)</span> : null}
                          {recent ? <span className="change">{`changé à ${heure(e.changeLe!)}`}</span> : null}
                        </>
                      ) : (
                        <span className="pas-pointe">Pas encore pointé</span>
                      )}
                    </td>
                    <td>{e.etat === "bloque" ? e.raison ?? e.tache ?? "" : e.etat === "attente" ? e.demandes.map(identifiantDemande).join(", ") : e.tache ?? ""}</td>
                    <td>{e.projet ?? ""}</td>
                    <td className="depuis">{e.depuis ? heure(e.depuis) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}

// ---------- Bureau d'Anthony (§ 5) et bandeau Anomalies (SEC-30) ----------
export function LienDemande({ lien, reference }: { lien: Lien | null; reference: string }) {
  if (!lien) return <span>{reference}</span>;
  const texte = lien.source === "github" ? `Ouvrir la ${lien.identifiant}` : `Lire le point d'étape ${lien.identifiant}`;
  if (!lien.url) {
    return <p className="aide">{`Lien vers ${lien.source === "github" ? "GitHub" : "Linear"} momentanément indisponible. Identifiant : ${lien.identifiant}.`}</p>;
  }
  return (
    <a href={lien.url} rel="noopener noreferrer">
      {texte}
    </a>
  );
}

export function titreDemande(v: ValidationVue): string {
  if (v.lien?.source === "github") return `Mise en ligne : ${v.lien.identifiant}`;
  if (v.lien) return `Point d'étape ${v.lien.identifiant}`;
  return v.reference;
}

interface PropsBureau {
  validations: ValidationVue[];
  anomalies: Anomalie[];
  chargement: boolean;
  erreur: boolean;
  onReessayer: () => void;
  onVu: (id: number) => Promise<void>;
}

export function Bureau({ validations, anomalies, chargement, erreur, onReessayer, onVu }: PropsBureau) {
  const maintenant = useMaintenant();
  const attente = validations.filter((v) => v.statut === "attente");
  const reglees = validations.filter((v) => v.statut === "resolue" && v.resolueLe && maintenant - Date.parse(v.resolueLe) < 24 * 3600_000);
  const plusAncienne = attente[0];
  return (
    <section className="panneau" aria-labelledby="t-demandes" id="demandes" tabIndex={-1}>
      <h2 id="t-demandes">Bureau d&apos;Anthony</h2>
      <div className={`anomalies${anomalies.length ? " actives" : ""}`} role="region" aria-labelledby="t-anomalies">
        <h3 id="t-anomalies">{anomalies.length === 0 ? "Anomalies : aucune" : `Anomalies : ${anomalies.length}`}</h3>
        {anomalies.length > 0 ? (
          <>
            <p className="aide">Signaux de sécurité du relais et du serveur. Un événement ne peut pas les effacer ; vous seul les marquez vus.</p>
            <ul>
              {anomalies.slice(0, 20).map((a) => (
                <li key={a.id}>
                  <time dateTime={a.quand}>{heure(a.quand)}</time> <strong>{LIBELLES_ANOMALIE[a.motif]}</strong>
                  <span className="raison">{`Relais ${a.kid ?? "inconnu"}${a.agent ? `, agent déclaré ${a.agent}` : ""}.`}</span>
                  <button type="button" className="bouton petit" onClick={() => void onVu(a.id)} aria-label={`Vu : ${LIBELLES_ANOMALIE[a.motif]} de ${heure(a.quand)}`}>
                    Vu
                  </button>
                </li>
              ))}
            </ul>
            {anomalies.length > 20 ? <p className="aide">{`Et ${anomalies.length - 20} autres.`}</p> : null}
          </>
        ) : null}
      </div>
      {chargement ? <p className="aide">Lecture des demandes…</p> : null}
      {erreur ? (
        <div className="erreur-bloc">
          <p>Impossible de lire les demandes. Vérifiez vos notifications dans Claude en attendant.</p>
          <button type="button" className="bouton" onClick={onReessayer}>
            Réessayer
          </button>
        </div>
      ) : null}
      {!chargement && !erreur ? (
        <p className="aide">
          {attente.length === 0
            ? "Rien n'attend votre accord. Les points d'étape et les mises en ligne arriveront ici."
            : `${attente.length} demande${attente.length > 1 ? "s attendent" : " attend"} votre accord. Vous validez par écrit dans le ticket ou la PR ; cet écran ne valide rien.`}
        </p>
      ) : null}
      {attente.map((v) => {
        const depuis = maintenant - Date.parse(v.demandeeLe);
        const ancienne = v === plusAncienne && depuis > 2 * 3600_000;
        return (
          <article key={v.id} className="demande" aria-labelledby={`t-${v.id}`}>
            <h3 id={`t-${v.id}`}>{titreDemande(v)}</h3>
            <dl>
              {v.objet ? (
                <>
                  <dt>Objet</dt>
                  <dd>{v.objet}</dd>
                </>
              ) : null}
              <dt>Projet</dt>
              <dd>{v.projet ?? "aucun"}</dd>
              <dt>Demandé par</dt>
              <dd>{`${v.agent}, à ${heure(v.demandeeLe)}`}</dd>
              <dt>Attend depuis</dt>
              <dd className={ancienne ? "gras" : undefined}>{ancienne ? `${duree(depuis)}, la plus ancienne` : duree(depuis)}</dd>
            </dl>
            <LienDemande lien={v.lien} reference={v.reference} />
          </article>
        );
      })}
      {reglees.map((v) => (
        <article key={v.id} className="demande reglee" aria-labelledby={`t-${v.id}`}>
          <h3 id={`t-${v.id}`}>{titreDemande(v)}</h3>
          <p>{`Résolue (déclarée par ${v.resoluePar ?? "inconnu"}, ${heure(v.resolueLe!)}).`}</p>
        </article>
      ))}
    </section>
  );
}

// ---------- Fil de la journée (§ 6) ----------
export const TYPES_FILTRE: Record<string, { libelle: string; types: string[] }> = {
  tache: { libelle: "Tâche démarrée", types: ["tache_demarree"] },
  outils: { libelle: "Outils", types: ["outil_utilise"] },
  livrable: { libelle: "Livrable", types: ["livrable_produit"] },
  veto: { libelle: "Veto ou renvoi", types: ["veto"] },
  blocage: { libelle: "Blocage", types: ["blocage"] },
  validation: { libelle: "Validation demandée", types: ["validation_demandee", "validation_resolue"] },
  lecon: { libelle: "Leçon ou procédure", types: ["lecon_ecrite", "procedure_ecrite"] },
};

export interface Filtres {
  pole: string;
  projet: string;
  type: string;
  agent: string;
}

const NOM_OUTIL: Record<string, [string, string]> = {
  Read: ["lecture", "lectures"],
  Write: ["écriture", "écritures"],
  Edit: ["écriture", "écritures"],
  MultiEdit: ["écriture", "écritures"],
  Bash: ["commande", "commandes"],
  Grep: ["recherche", "recherches"],
  Glob: ["recherche", "recherches"],
};

export function resumeOutils(evts: EvenementVu[]): string {
  const c = new Map<string, number>();
  for (const e of evts) {
    const [s, p] = NOM_OUTIL[e.outil ?? ""] ?? ["autre outil", "autres outils"];
    c.set(`${s}|${p}`, (c.get(`${s}|${p}`) ?? 0) + 1);
  }
  return [...c.entries()].map(([k, n]) => `${n} ${n > 1 ? k.split("|")[1] : k.split("|")[0]}`).join(", ") + ".";
}

const LIBELLE_LIGNE: Record<string, string> = {
  tache_demarree: "démarre",
  tache_terminee: "termine sa tâche",
  livrable_produit: "livre",
  veto: "émet un veto ou un renvoi",
  lecon_ecrite: "écrit une leçon",
  procedure_ecrite: "écrit une procédure",
  validation_demandee: "demande votre accord",
  validation_resolue: "déclare une validation réglée",
  blocage: "est bloqué",
  tokens: "déclare des tokens",
};

function classeLigne(type: string): string {
  if (type === "blocage" || type === "veto") return "t-blocage";
  if (type.startsWith("validation")) return "t-validation";
  if (type === "outil_utilise") return "t-outil";
  return "";
}

type Ligne = { cle: string; principal: EvenementVu; groupe: EvenementVu[] };

export function regrouper(evts: EvenementVu[]): Ligne[] {
  const lignes: Ligne[] = [];
  for (const e of evts) {
    const der = lignes[lignes.length - 1];
    if (e.type === "outil_utilise" && !e.suspect && der && der.principal.type === "outil_utilise" && !der.principal.suspect && der.principal.agent === e.agent) {
      der.groupe.push(e);
      continue;
    }
    lignes.push({ cle: e.id, principal: e, groupe: [e] });
  }
  return lignes;
}

function intertitre(iso: string, maintenant: number): string {
  const t = Date.parse(iso);
  if (maintenant - t < 15 * 60_000) return "Dernier quart d'heure";
  const d = new Date(t);
  const j = new Date(maintenant);
  const memeJour = d.toDateString() === j.toDateString();
  if (memeJour) return d.getHours() >= 12 ? "Cet après-midi" : "Ce matin";
  const hier = new Date(maintenant - 24 * 3600_000);
  if (d.toDateString() === hier.toDateString()) return "Hier";
  return "Plus ancien";
}

interface PropsFil {
  evenements: EvenementVu[];
  filtres: Filtres;
  projets: string[];
  pause: boolean;
  enAttente: number;
  chargement: boolean;
  erreur: boolean;
  plusAnciens: boolean;
  coupeDepuis: string | null;
  onFiltres: (f: Filtres) => void;
  onPause: () => void;
  onPlusAnciens: () => Promise<void>;
  onReessayer: () => void;
}

export function Fil(p: PropsFil) {
  const maintenant = useMaintenant();
  const [lecture, setLecture] = useState(false);
  const [erreurAnciens, setErreurAnciens] = useState(false);
  const f = p.filtres;
  const visibles = p.evenements.filter(
    (e) =>
      (!f.pole || e.pole === f.pole) &&
      (!f.projet || e.projet === f.projet) &&
      (!f.agent || e.agent === f.agent) &&
      (!f.type || TYPES_FILTRE[f.type]?.types.includes(e.type)) &&
      e.type !== "tokens",
  );
  const lignes = regrouper(visibles);
  const filtre = Boolean(f.pole || f.projet || f.type || f.agent);
  const effacer = () => p.onFiltres({ pole: "", projet: "", type: "", agent: "" });
  const titres: (string | null)[] = [];
  let precedent = "";
  for (const l of lignes) {
    const t = intertitre(l.principal.recuLe, maintenant);
    titres.push(t !== precedent ? t : null);
    precedent = t;
  }
  return (
    <section className="panneau fil" aria-labelledby="t-fil" id="fil">
      <div className="fil-tete">
        <h2 id="t-fil">Fil de la journée</h2>
        <button type="button" className="bouton" aria-pressed={p.pause} onClick={p.onPause}>
          {p.pause ? "Reprendre le fil" : "Mettre le fil en pause"}
        </button>
      </div>
      <fieldset className="filtres">
        <legend>Filtrer le fil</legend>
        <label>
          Pôle
          <select value={f.pole} onChange={(e) => p.onFiltres({ ...f, pole: e.target.value })}>
            <option value="">Tous</option>
            {POLES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          Projet
          <select value={f.projet} onChange={(e) => p.onFiltres({ ...f, projet: e.target.value })}>
            <option value="">Tous</option>
            {p.projets.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select value={f.type} onChange={(e) => p.onFiltres({ ...f, type: e.target.value })}>
            <option value="">Tous</option>
            {Object.entries(TYPES_FILTRE).map(([k, v]) => (
              <option key={k} value={k}>
                {v.libelle}
              </option>
            ))}
          </select>
        </label>
        <label>
          Agent
          <select value={f.agent} onChange={(e) => p.onFiltres({ ...f, agent: e.target.value })}>
            <option value="">Tous</option>
            {AGENTS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="bouton" onClick={effacer}>
          Effacer les filtres
        </button>
      </fieldset>
      {p.pause ? (
        <p className="en-pause" id="en-pause">
          {`Fil en pause. ${p.enAttente} nouvel${p.enAttente > 1 ? "s événements attendent" : " événement attend"}.`}
        </p>
      ) : null}
      {p.coupeDepuis ? <p className="en-pause">{`Coupure du direct à ${heure(p.coupeDepuis)}`}</p> : null}
      {p.chargement ? <p className="aide">Lecture du fil…</p> : null}
      {p.erreur ? (
        <div className="erreur-bloc">
          <p>Impossible de lire le fil.</p>
          <button type="button" className="bouton" onClick={p.onReessayer}>
            Réessayer
          </button>
        </div>
      ) : null}
      {!p.chargement && !p.erreur && lignes.length === 0 ? (
        filtre ? (
          <div>
            <p>Aucun événement pour ces filtres.</p>
            <button type="button" className="bouton" onClick={effacer}>
              Effacer les filtres
            </button>
          </div>
        ) : (
          <p>Rien encore aujourd&apos;hui. Le premier événement apparaîtra ici.</p>
        )
      ) : null}
      <div role="log" aria-label="Fil de la journée" aria-live={p.pause ? "off" : "polite"} aria-relevant="additions">
      <ol>
        {lignes.map((l, i) => {
          const e = l.principal;
          const titre = titres[i];
          const montrerTitre = titre !== null;
          return (
            <Fragment key={l.cle}>
              {montrerTitre ? (
                <li className="intertitre" aria-hidden="false">
                  {titre}
                </li>
              ) : null}
              <li className={`${classeLigne(e.type)}${e.suspect ? " suspect" : ""}`}>
                <time dateTime={e.horodatage}>{heure(e.horodatage)}</time>
                {`${e.agent} `}
                {e.type === "outil_utilise" ? (
                  <>
                    <span className="type">Outils</span>
                    {` : ${resumeOutils(l.groupe)}`}
                    {l.groupe.length > 1 ? <span className="raison">{`Regroupés depuis ${heure(l.groupe[l.groupe.length - 1]!.horodatage)}.`}</span> : null}
                  </>
                ) : (
                  <>
                    <span className="type">{LIBELLE_LIGNE[e.type]}</span>
                    {e.objet ? ` : ${e.objet}` : ""}
                    {e.reference ? ` (${e.lien?.identifiant ?? e.reference})` : ""}
                  </>
                )}
                {e.suspect ? <span className="raison marque-texte">{`Suspect : ${LIBELLES_SUSPECT[e.suspect]}.`}</span> : null}
              </li>
            </Fragment>
          );
        })}
      </ol>
      </div>
      <p className="compte" role="status">{`${visibles.length} événement${visibles.length > 1 ? "s" : ""} affiché${visibles.length > 1 ? "s" : ""}.`}</p>
      {p.plusAnciens ? (
        <button
          type="button"
          className="bouton"
          disabled={lecture}
          onClick={async () => {
            setLecture(true);
            setErreurAnciens(false);
            try {
              await p.onPlusAnciens();
            } catch {
              setErreurAnciens(true);
            } finally {
              setLecture(false);
            }
          }}
        >
          {lecture ? "Lecture des événements plus anciens…" : "Afficher les événements plus anciens"}
        </button>
      ) : !p.chargement && p.evenements.length > 0 ? (
        <p className="aide">Début de l&apos;historique : les événements de plus de 90 jours sont effacés.</p>
      ) : null}
      {erreurAnciens ? <p className="aide">Impossible de lire les événements plus anciens.</p> : null}
    </section>
  );
}

// ---------- Projets (§ 7) ----------
export function Projets({ projets, onOuvrir }: { projets: ProjetVu[]; onOuvrir: (p: string, el: HTMLElement) => void }) {
  return (
    <section className="panneau" aria-labelledby="t-projets" id="projets">
      <h2 id="t-projets">Projets</h2>
      {projets.length === 0 ? <p className="aide">Aucun projet en cours.</p> : null}
      <ul className="projets">
        {projets.map((p) => (
          <li key={p.id}>
            <button type="button" className="qui" onClick={(e) => onOuvrir(p.id, e.currentTarget)}>
              {p.id}
            </button>
            {` : étape ${NUMERO_ETAPE[p.etape] ?? ""} ${p.etape}, depuis ${heure(p.depuis)}. Aujourd'hui : ${nombre(p.tokensJour)} tokens.`}
          </li>
        ))}
      </ul>
    </section>
  );
}
