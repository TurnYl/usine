"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { appliquer, etatsInitiaux } from "@/lib/etat";
import { projetsDepuis } from "@/lib/projets";
import type { Anomalie, EtatsAgents, EvenementVu, Instantane, MessageFlux, ProjetVu, ValidationVue } from "@/lib/types";

export type Statut = "chargement" | "pret" | "erreur";
export type Direct = "attente" | "ouvert" | "coupe";

export interface Usine {
  statut: Statut;
  direct: Direct;
  coupeDepuis: string | null;
  prochaineTentative: number | null;
  etats: EtatsAgents;
  evenements: EvenementVu[];
  validations: ValidationVue[];
  anomalies: Anomalie[];
  projets: ProjetVu[];
  plusAnciens: boolean;
  /** Changements notables à annoncer (agent bloqué, demande reçue ou réglée, direct perdu ou rétabli). */
  annonces: string[];
  /** Incrémenté à chaque nouvel événement : la fiche ouverte se rafraîchit. */
  version: number;
  /** Faux pendant une reprise : tout le monde apparaît à sa place, sans trajet. */
  trajets: boolean;
  reessayer: () => void;
  plusAnciensCharges: (e: EvenementVu[], encore: boolean) => void;
  vuAnomalie: (id: number) => Promise<void>;
}

const DELAIS = [5, 10, 20, 40, 60];

function versConnexion(expire: boolean) {
  const retour = window.location.pathname + window.location.search;
  const p = new URLSearchParams();
  if (retour !== "/") p.set("retour", retour);
  if (expire) p.set("expire", "1");
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- rechargement complet voulu : la session a expiré
  window.location.href = `/connexion${p.size ? `?${p}` : ""}`;
}

export function useUsine(): Usine {
  const [statut, setStatut] = useState<Statut>("chargement");
  const [direct, setDirect] = useState<Direct>("attente");
  const [coupeDepuis, setCoupeDepuis] = useState<string | null>(null);
  const [prochaineTentative, setProchaine] = useState<number | null>(null);
  const [etats, setEtats] = useState<EtatsAgents>(etatsInitiaux);
  const [evenements, setEvenements] = useState<EvenementVu[]>([]);
  const [validations, setValidations] = useState<ValidationVue[]>([]);
  const [anomalies, setAnomalies] = useState<Anomalie[]>([]);
  const [projets, setProjets] = useState<ProjetVu[]>([]);
  const [plusAnciens, setPlusAnciens] = useState(false);
  const [annonces, setAnnonces] = useState<string[]>([]);
  const [version, setVersion] = useState(0);
  const [trajets, setTrajets] = useState(false);
  const source = useRef<EventSource | null>(null);
  const tentative = useRef(0);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  const vus = useRef(new Set<string>());
  const coupe = useRef<string | null>(null);
  const enLecture = useRef(false);
  const tampon = useRef<MessageFlux[]>([]);
  const relancerFlux = useRef<() => void>(() => {});
  const relancerTout = useRef<() => void>(() => {});

  const annoncer = useCallback((t: string) => setAnnonces((a) => [...a, t]), []);

  const recevoir = useCallback(
    (m: MessageFlux) => {
      // Pendant la lecture de l'instantané, les messages attendent : ils seront rejoués après, sans doublon.
      if (enLecture.current) {
        tampon.current.push(m);
        return;
      }
      if (m.genre === "evenement") {
        const e = m.evenement;
        if (vus.current.has(e.id)) return;
        vus.current.add(e.id);
        setTrajets(true);
        setEtats((s) => {
          const suivant = appliquer(s, e);
          if (suivant[e.agent].etat === "bloque" && s[e.agent].etat !== "bloque") annoncer(`${e.agent} bloqué.`);
          return suivant;
        });
        setEvenements((l) => [e, ...l].slice(0, 2000));
        setProjets((p) => projetsDepuis([e], p));
        setVersion((v) => v + 1);
      } else if (m.genre === "validation") {
        const v = m.validation;
        setValidations((l) => [...l.filter((x) => x.id !== v.id), v].sort((a, b) => a.demandeeLe.localeCompare(b.demandeeLe)));
        annoncer(v.statut === "attente" ? `Nouvelle demande : ${v.reference}, de ${v.agent}.` : `${v.reference} réglé, retiré du bureau.`);
      } else if (m.genre === "anomalie") {
        setAnomalies((l) => [m.anomalie, ...l.filter((a) => a.id !== m.anomalie.id)]);
      } else if (m.genre === "anomalie_vue") {
        setAnomalies((l) => l.filter((a) => a.id !== m.id));
      }
    },
    [annoncer],
  );

  const charger = useCallback(async (): Promise<boolean> => {
    enLecture.current = true;
    try {
      const r = await fetch("/api/etat", { cache: "no-store" });
      if (r.status === 401) {
        versConnexion(true);
        return false;
      }
      if (!r.ok) throw new Error("etat");
      const d = (await r.json()) as Instantane;
      setTrajets(false);
      setEtats(d.etats);
      setValidations(d.validations);
      setAnomalies(d.anomalies);
      setProjets(d.projets);
      setPlusAnciens(d.plusAnciens);
      const nouveaux = d.evenements.filter((e) => !vus.current.has(e.id)).length;
      if (coupe.current && nouveaux > 0) annoncer(`Direct rétabli. ${nouveaux} événements reçus pendant la coupure.`);
      else if (coupe.current) annoncer("Direct rétabli.");
      vus.current = new Set(d.evenements.map((e) => e.id));
      setEvenements(d.evenements);
      setStatut("pret");
      return true;
    } catch {
      setStatut((s) => (s === "pret" ? s : "erreur"));
      return false;
    } finally {
      enLecture.current = false;
      const enAttente = tampon.current.splice(0);
      for (const m of enAttente) recevoir(m);
    }
  }, [annoncer, recevoir]);

  const ouvrirFlux = useCallback(() => {
    source.current?.close();
    const es = new EventSource("/api/flux");
    source.current = es;
    for (const genre of ["evenement", "validation", "anomalie", "anomalie_vue"]) {
      es.addEventListener(genre, (ev) => {
        try {
          recevoir(JSON.parse((ev as MessageEvent<string>).data) as MessageFlux);
        } catch {
          // message illisible : ignoré
        }
      });
    }
    es.addEventListener("session", () => {
      es.close();
      versConnexion(true);
    });
    es.addEventListener("ouvert", () => {
      tentative.current = 0;
      setProchaine(null);
      setDirect("ouvert");
      if (coupe.current) {
        void charger().then(() => {
          coupe.current = null;
          setCoupeDepuis(null);
        });
      }
    });
    es.onerror = () => {
      es.close();
      if (!coupe.current) {
        coupe.current = new Date().toISOString();
        setCoupeDepuis(coupe.current);
        annoncer("Le direct est coupé.");
      }
      setDirect("coupe");
      const delai = DELAIS[Math.min(tentative.current, DELAIS.length - 1)]!;
      tentative.current += 1;
      setProchaine(Date.now() + delai * 1000);
      if (minuteur.current) clearTimeout(minuteur.current);
      minuteur.current = setTimeout(async () => {
        // Session expirée ? L'instantané le dit (401) et renvoie vers la connexion.
        const r = await fetch("/api/etat", { cache: "no-store" }).catch(() => null);
        if (r?.status === 401) return versConnexion(true);
        relancerFlux.current();
      }, delai * 1000);
    };
  }, [annoncer, charger, recevoir]);

  const demarrer = useCallback(async () => {
    if (minuteur.current) clearTimeout(minuteur.current);
    setProchaine(null);
    // Le flux s'ouvre d'abord : aucun événement ne tombe entre l'instantané et l'abonnement.
    ouvrirFlux();
    if (!(await charger())) {
      source.current?.close();
      setProchaine(Date.now() + 20_000);
      minuteur.current = setTimeout(() => relancerTout.current(), 20_000);
    }
  }, [charger, ouvrirFlux]);

  useEffect(() => {
    relancerFlux.current = ouvrirFlux;
    relancerTout.current = () => void demarrer();
  }, [ouvrirFlux, demarrer]);

  useEffect(() => {
    const id = setTimeout(() => void demarrer(), 0);
    return () => {
      clearTimeout(id);
      source.current?.close();
      if (minuteur.current) clearTimeout(minuteur.current);
    };
  }, [demarrer]);

  const reessayer = useCallback(() => {
    tentative.current = 0;
    if (statut === "erreur") void demarrer();
    else ouvrirFlux();
  }, [demarrer, ouvrirFlux, statut]);

  const plusAnciensCharges = useCallback((e: EvenementVu[], encore: boolean) => {
    setEvenements((l) => [...l, ...e.filter((x) => !l.some((y) => y.id === x.id))]);
    setPlusAnciens(encore);
  }, []);

  const vuAnomalie = useCallback(async (id: number) => {
    const r = await fetch(`/api/anomalies/${id}/vu`, { method: "POST" });
    if (r.ok) setAnomalies((l) => l.filter((a) => a.id !== id));
  }, []);

  return {
    statut,
    direct,
    coupeDepuis,
    prochaineTentative,
    etats,
    evenements,
    validations,
    anomalies,
    projets,
    plusAnciens,
    annonces,
    version,
    trajets,
    reessayer,
    plusAnciensCharges,
    vuAnomalie,
  };
}
