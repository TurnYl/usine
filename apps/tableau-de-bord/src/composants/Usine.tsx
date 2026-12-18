"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { compter } from "@/lib/etat";
import { date, heure } from "@/lib/format";
import type { EvenementVu } from "@/lib/types";
import type { AgentId } from "@/lib/usine";
import { NUMERO_ETAPE } from "@/scene/donnees";
import { Scene } from "@/scene/Scene";
import { FicheAgent, FicheProjet } from "./Fiches";
import { Bureau, Fil, Pointeuse, Projets, useMaintenant, type Filtres } from "./Panneaux";
import { useUsine } from "./useUsine";

const VIDES: Filtres = { pole: "", projet: "", type: "", agent: "" };

function lireFiltres(): Filtres {
  if (typeof window === "undefined") return VIDES;
  const p = new URLSearchParams(window.location.search);
  return { pole: p.get("pole") ?? "", projet: p.get("projet") ?? "", type: p.get("type") ?? "", agent: p.get("agent") ?? "" };
}

export function Usine() {
  const u = useUsine();
  const maintenant = useMaintenant(5_000);
  const [filtres, setFiltres] = useState<Filtres>(VIDES);
  const [pause, setPause] = useState(false);
  const [figeAu, setFigeAu] = useState<string | null>(null);
  const [focus, setFocus] = useState<AgentId | null>(null);
  const [repere, setRepere] = useState<AgentId | null>(null);
  const [fiche, setFiche] = useState<{ agent?: string; projet?: string } | null>(null);
  const [sansAnim, setSansAnim] = useState(false);
  const [annonce, setAnnonce] = useState("");
  const declencheur = useRef<HTMLElement | null>(null);
  const annoncesLues = useRef(0);

  useEffect(() => {
    const id = setTimeout(() => {
      setFiltres(lireFiltres());
      setSansAnim(window.localStorage.getItem("usine-sans-anim") === "1");
    }, 0);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("sans-anim", sansAnim);
  }, [sansAnim]);

  // Une seule région polie, au plus une annonce toutes les 5 s (maquettes § 0).
  useEffect(() => {
    const id = setInterval(() => {
      const nouvelles = u.annonces.slice(annoncesLues.current);
      if (nouvelles.length === 0) return;
      annoncesLues.current = u.annonces.length;
      setAnnonce(nouvelles.length === 1 ? nouvelles[0]! : `${nouvelles.length} changements : ${nouvelles.join(" ")}`);
    }, 5_000);
    return () => clearInterval(id);
  }, [u.annonces]);

  const attente = u.validations.filter((v) => v.statut === "attente").length;
  useEffect(() => {
    document.title = attente > 0 ? `L'usine : ${attente} demande${attente > 1 ? "s attendent" : " attend"} votre accord` : "L'usine";
  }, [attente]);

  const changerFiltres = useCallback((f: Filtres) => {
    setFiltres(f);
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
    window.history.replaceState(null, "", `${window.location.pathname}${p.size ? `?${p}` : ""}${window.location.hash}`);
  }, []);

  // Pause : le fil garde son image ; la scène et la pointeuse continuent.
  const evenementsFil: EvenementVu[] = pause && figeAu ? u.evenements.filter((e) => e.recuLe <= figeAu) : u.evenements;
  const enAttente = pause && figeAu ? u.evenements.length - evenementsFil.length : 0;
  const basculerPause = () => {
    if (pause) {
      if (enAttente > 0) setAnnonce(`${enAttente} événements ajoutés.`);
      setPause(false);
      setFigeAu(null);
    } else {
      setPause(true);
      setFigeAu(u.evenements[0]?.recuLe ?? new Date().toISOString());
    }
  };

  const ouvrirAgent = (a: AgentId, el: HTMLElement) => {
    declencheur.current = el;
    setFiche({ agent: a });
  };
  const ouvrirProjet = (p: string, el: HTMLElement | null) => {
    if (el) declencheur.current = el;
    setFiche({ projet: p });
  };
  const fermer = () => {
    setFiche(null);
    const el = declencheur.current;
    setTimeout(() => el?.focus(), 0);
  };

  const plusAnciens = async () => {
    const dernier = u.evenements[u.evenements.length - 1];
    const p = new URLSearchParams();
    if (filtres.pole) p.set("pole", filtres.pole);
    if (filtres.projet) p.set("projet", filtres.projet);
    if (filtres.agent) p.set("agent", filtres.agent);
    if (dernier) p.set("avant", dernier.recuLe);
    const r = await fetch(`/api/fil?${p}`, { cache: "no-store" });
    if (!r.ok) throw new Error("fil");
    const d = (await r.json()) as { evenements: EvenementVu[]; plusAnciens: boolean };
    u.plusAnciensCharges(d.evenements, d.plusAnciens);
  };

  const c = compter(u.etats);
  const chargement = u.statut === "chargement";
  const erreur = u.statut === "erreur";
  const coupe = u.direct === "coupe" && u.statut === "pret";
  const reste = u.prochaineTentative ? Math.max(0, Math.round((u.prochaineTentative - maintenant) / 1000)) : null;
  const projetsActifs = u.projets;

  return (
    <>
      <a className="saut" href="#demandes">
        Aller aux demandes qui attendent votre accord
      </a>
      <a className="saut" href="#pointeuse">
        Aller à la pointeuse
      </a>
      <div className="page">
        <header className="bandeau">
          <h1>L&apos;usine</h1>
          <p>{`${date(new Date(maintenant)).replace(/^./, (x) => x.toUpperCase())}, ${heure(new Date(maintenant))}.`}</p>
          <p className={`temoin ${coupe || erreur ? "temoin-coupe" : "temoin-direct"}`}>
            <span className="temoin-ecran" aria-hidden="true" />
            {erreur ? "Hors ligne" : coupe && u.coupeDepuis ? `Direct coupé depuis ${heure(u.coupeDepuis)}` : u.direct === "ouvert" ? "En direct" : "Connexion au direct…"}
          </p>
          <p id="resume-general">
            {chargement
              ? "Lecture de l'usine…"
              : c.pointes === 0
                ? "Aucun agent n'a encore pointé."
                : `${c.travail} au travail, ${c.repos} au repos, ${c.bloque} bloqué${c.bloque > 1 ? "s" : ""}. `}
            {!chargement && attente > 0 ? <a href="#demandes">{`${attente} demande${attente > 1 ? "s attendent" : " attend"} votre accord`}</a> : null}
            {!chargement && attente > 0 ? "." : null}
          </p>
          {projetsActifs.slice(0, 3).map((p) => (
            <p key={p.id}>{`Projet en cours : ${p.id}, à l'étape ${p.etape}.`}</p>
          ))}
          {projetsActifs.length > 3 ? (
            <p>
              <a href="#projets">{`et ${projetsActifs.length - 3} autres projets`}</a>
            </p>
          ) : null}
          <div className="bandeau-actions">
            <button
              type="button"
              className="bouton bouton-cour"
              aria-pressed={sansAnim}
              onClick={() => {
                window.localStorage.setItem("usine-sans-anim", sansAnim ? "0" : "1");
                setSansAnim(!sansAnim);
              }}
            >
              Arrêter les animations
            </button>
            <form method="post" action="/api/deconnexion">
              <button type="submit" className="bouton bouton-cour">
                Se déconnecter
              </button>
            </form>
          </div>
        </header>

        {erreur || coupe ? (
          <div className="alerte" role="alert">
            <p>
              {erreur
                ? `Impossible de lire l'état de l'usine.${reste !== null ? ` Nouvelle tentative dans ${reste} s.` : ""}`
                : `Le direct est coupé depuis ${heure(u.coupeDepuis!)}.${reste !== null ? ` Nouvelle tentative dans ${Math.ceil(reste / 5) * 5} s.` : ""}`}
            </p>
            <button type="button" className="bouton" onClick={u.reessayer}>
              Réessayer maintenant
            </button>
          </div>
        ) : null}

        <main>
          <section aria-labelledby="t-scene">
            <h2 id="t-scene" className="cache">
              Le bâtiment, vu en coupe
            </h2>
            <div className="scene-cadre">
              <Scene
                etats={u.etats}
                validations={u.validations}
                projets={projetsActifs.map((p) => ({ id: p.id, etape: p.etape }))}
                figee={coupe || erreur}
                imageDe={coupe ? u.coupeDepuis : null}
                focus={focus}
                repere={repere}
                animer={u.trajets && !sansAnim}
                onFocus={setFocus}
                onOuvrir={ouvrirAgent}
                onOuvrirProjet={(p, el) => ouvrirProjet(p, el)}
              />
            </div>
            <p className="lire" id="lire-scene">
              <strong>Lire la scène :</strong> au poste, écran vert, on travaille. À la cantine, tasse en main, on se repose. Dans la
              file du bureau d&apos;Anthony, dossier jaune, on attend votre accord. Debout, bras croisés, panneau « Bloqué » et écran
              rouge : on est bloqué. Une étiquette « ? » à bord tireté marque un dernier événement suspect. La caisse sur le
              convoyeur dit l&apos;étape du projet{projetsActifs[0] ? ` (${projetsActifs[0].id} : ${NUMERO_ETAPE[projetsActifs[0].etape]} ${projetsActifs[0].etape})` : ""}.
              Tout est aussi écrit dans la pointeuse.
            </p>
          </section>

          <div className="tableau">
            <div className="colonne">
              <Pointeuse
                etats={u.etats}
                chargement={chargement}
                erreur={erreur}
                etatDe={coupe ? u.coupeDepuis : null}
                onOuvrir={ouvrirAgent}
                onRepere={setRepere}
                onReessayer={u.reessayer}
              />
              <Fil
                evenements={evenementsFil}
                filtres={filtres}
                projets={projetsActifs.map((p) => p.id)}
                pause={pause}
                enAttente={enAttente}
                chargement={chargement}
                erreur={erreur}
                plusAnciens={u.plusAnciens}
                coupeDepuis={coupe ? u.coupeDepuis : null}
                onFiltres={changerFiltres}
                onPause={basculerPause}
                onPlusAnciens={plusAnciens}
                onReessayer={u.reessayer}
              />
            </div>
            <div className="colonne">
              <Bureau validations={u.validations} anomalies={u.anomalies} chargement={chargement} erreur={erreur} onReessayer={u.reessayer} onVu={u.vuAnomalie} />
              <Projets projets={projetsActifs} onOuvrir={(p, el) => ouvrirProjet(p, el)} />
            </div>
          </div>
        </main>
        <footer className="pied">
          <p>Accès réservé. Données de démonstration tant que le déploiement réel n&apos;est pas validé.</p>
          <button
            type="button"
            className="bouton bouton-cour"
            aria-pressed={sansAnim}
            onClick={() => {
              window.localStorage.setItem("usine-sans-anim", sansAnim ? "0" : "1");
              setSansAnim(!sansAnim);
            }}
          >
            Arrêter les animations
          </button>
        </footer>
      </div>
      <div id="annonce" className="cache" aria-live="polite" role="status">
        {annonce}
      </div>
      {fiche?.agent ? (
        <FicheAgent
          agent={fiche.agent}
          etats={u.etats}
          validations={u.validations}
          version={u.version}
          onFermer={fermer}
          onVoirFil={(a) => {
            setFiche(null);
            changerFiltres({ ...filtres, agent: a });
            setTimeout(() => document.getElementById("t-fil")?.scrollIntoView(), 0);
          }}
          onOuvrirProjet={(p) => setFiche({ projet: p })}
        />
      ) : null}
      {fiche?.projet ? <FicheProjet projet={fiche.projet} version={u.version} onFermer={fermer} /> : null}
    </>
  );
}
