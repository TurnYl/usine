"use client";

import { createElement, Fragment, useEffect, useLayoutEffect, useMemo, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import type { EtatsAgents, ValidationVue } from "@/lib/types";
import { AGENTS, LIBELLES_ETAT, type AgentId } from "@/lib/usine";
import { heure } from "@/lib/format";
import { DECOR } from "./decor.generated";
import { CAISSE, NUMERO_ETAPE, POSTES } from "./donnees";
import { identifiantDemande, placer, type BulleCalculee, type PlacementAgent } from "./placement";
import { trajet } from "./trajets";
import type { Noeud } from "./types";

export interface ProjetScene {
  id: string;
  etape: string;
}

interface Props {
  etats: EtatsAgents;
  validations: ValidationVue[];
  projets: ProjetScene[];
  figee: boolean;
  imageDe: string | null;
  focus: AgentId | null;
  repere: AgentId | null;
  animer: boolean;
  onFocus: (a: AgentId) => void;
  onOuvrir: (a: AgentId, declencheur: HTMLElement) => void;
  onOuvrirProjet: (p: string, declencheur: HTMLElement) => void;
}

/** Nom accessible, toujours dans cet ordre (sprites.md § 9). */
export function nomAccessible(etats: EtatsAgents, id: AgentId): string {
  const e = etats[id];
  if (!e.etat) return `${id}, ${e.pole}. Pas encore pointé. Ouvrir la fiche.`;
  const quoi = e.etat === "bloque" ? e.raison ?? e.tache : e.etat === "attente" ? e.demandes.map(identifiantDemande).join(", ") : e.tache;
  const depuis = e.depuis ? ` depuis ${heure(e.depuis)}` : "";
  return `${id}, ${e.pole}. ${LIBELLES_ETAT[e.etat]}${depuis}${quoi ? ` : ${quoi}` : ""}.${e.suspect ? " Dernier événement suspect." : ""} Ouvrir la fiche.`;
}

function Bulle({ b, id }: { b: BulleCalculee; id: AgentId }) {
  const { x, y, l, h } = b.rect;
  if (b.repliee) {
    return (
      <g id={`bulle-${id}`} className="bulle repliee">
        <polygon className="b-corps" points={`${x + 2},${y} ${x + l - 2},${y} ${x + l},${y + 2} ${x + l},${y + h - 2} ${x + l - 2},${y + h} ${x + 2},${y + h} ${x},${y + h - 2} ${x},${y + 2}`} />
        <rect x={x + 3} y={y + 5} width={2} height={2} className="f-fonte" />
        <rect x={x + 6} y={y + 5} width={2} height={2} className="f-fonte" />
        <rect x={x + 9} y={y + 5} width={2} height={2} className="f-fonte" />
      </g>
    );
  }
  const corps = `${x + 2},${y} ${x + l - 2},${y} ${x + l},${y + 2} ${x + l},${y + h - 2} ${x + l - 2},${y + h} ${x + 2},${y + h} ${x},${y + h - 2} ${x},${y + 2}`;
  const baseY = b.haut ? y + 1 : y + h - 1;
  const queue = `${b.x1},${baseY} ${b.x1 + 10},${baseY} ${b.pointe[0]},${b.pointe[1]}`;
  return (
    <g id={`bulle-${id}`} className={`bulle ouvre${b.bloque ? " bulle-bloque" : ""}`}>
      <polygon className="b-queue" points={queue} />
      <polygon className="b-corps" points={corps} />
      <rect x={b.x1 + 2} y={b.haut ? y - 1 : y + h - 2} width={7} height={b.bloque ? 4 : 3} className="f-papier" />
      <text className="b-nom" x={x + 8} y={y + 14}>
        {b.nom}
      </text>
      {b.bloque ? (
        <>
          <text className="b-act" x={x + 8} y={y + 30}>
            <tspan className="b-rouge">Bloqué :</tspan> {b.lignes[0]}
          </text>
          <text className="b-act" x={x + 8} y={y + 46}>
            {b.lignes[1]}
          </text>
        </>
      ) : (
        <text className="b-act" x={x + 8} y={y + 30}>
          {b.lignes[0]}
        </text>
      )}
    </g>
  );
}

function Panneau({ p, id }: { p: [number, number]; id: AgentId }) {
  return (
    <g id={`panneau-${id}`} transform={`translate(${p[0]} ${p[1]})`} aria-hidden="true">
      <rect x={-1} y={-28} width={2} height={28} className="f-fonte" />
      <rect x={-30} y={-46} width={60} height={20} className="panneau-plaque" />
      <text className="panneau-txt" x={0} y={-31} textAnchor="middle">
        Bloqué
      </text>
    </g>
  );
}

interface PropsAgent {
  pa: PlacementAgent;
  label: string;
  suspect: boolean;
  actif: boolean;
  repere: boolean;
  animer: boolean;
  onOuvrir: (a: AgentId, el: HTMLElement) => void;
  onFocus: (a: AgentId) => void;
  positions: RefObject<Map<AgentId, { x: number; y: number }>>;
}

function Agent({ pa, label, suspect, actif, repere, animer, onOuvrir, onFocus, positions }: PropsAgent) {
  const ref = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    // Dernière position connue, gardée par la scène : l'agent change de groupe (pièce, cantine, file) en marchant.
    const prec = positions.current.get(pa.agent);
    positions.current.set(pa.agent, { x: pa.x, y: pa.y });
    if (!el || !prec || (prec.x === pa.x && prec.y === pa.y) || !animer || document.hidden) return;
    const { images, duree } = trajet(prec, { x: pa.x, y: pa.y });
    el.classList.add("en-marche");
    const animation = el.animate(images, { duration: duree, fill: "none" });
    animation.onfinish = animation.oncancel = () => el.classList.remove("en-marche");
    return () => animation.cancel();
  }, [pa.agent, pa.x, pa.y, animer, positions]);
  const p = POSTES[pa.agent];
  return (
    <g
      ref={ref}
      id={`agent-${pa.agent}`}
      className={`agent d${p.decalage}${repere ? " repere" : ""}${suspect ? " suspect" : ""}`}
      data-agent={pa.agent}
      data-pole={AGENTS.find((a) => a.id === pa.agent)?.pole}
      data-etat={pa.etat}
      data-pose={pa.dataPose}
      transform={`translate(${pa.x} ${pa.y})`}
      tabIndex={actif ? 0 : -1}
      role="button"
      aria-label={label}
      onClick={(e) => onOuvrir(pa.agent, e.currentTarget as unknown as HTMLElement)}
      onFocus={() => onFocus(pa.agent)}
    >
      <rect className="anneau-fond" x={-15} y={-44} width={30} height={50} />
      <rect className="anneau" x={-15} y={-44} width={30} height={50} />
      <g className="anim">
        <use className="pose" href={`#${pa.pose}`} />
        <g className="tete">
          {p.accessoires.map((acc) => (
            <use key={acc} className={acc.startsWith("visage") ? "visage" : undefined} href={`#${acc}`} />
          ))}
        </g>
      </g>
      {suspect ? (
        // Marque « suspect » (SEC-30) : étiquette à bord tireté et point d'interrogation, pas seulement une couleur.
        <g className="marque-suspect" aria-hidden="true" transform="translate(10 -46)">
          <rect x={0} y={0} width={14} height={14} />
          <text x={7} y={11} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
    </g>
  );
}

function Caisse({ projet, rang, onOuvrir }: { projet: ProjetScene; rang: number; onOuvrir: (p: string, el: HTMLElement) => void }) {
  const c = CAISSE[projet.etape];
  if (!c) return null;
  const dx = rang * 24;
  const [ex, ey] = c.etiquette;
  const ouvrir = (el: Element) => onOuvrir(projet.id, el as HTMLElement);
  return (
    <g
      id={`caisse-${projet.id}`}
      data-projet={projet.id}
      data-etape={projet.etape}
      role="button"
      tabIndex={0}
      aria-label={`Projet ${projet.id}, étape ${NUMERO_ETAPE[projet.etape]} ${projet.etape}. Ouvrir la fiche du projet.`}
      className="caisse"
      onClick={(e) => ouvrir(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          ouvrir(e.currentTarget);
        }
      }}
    >
      <g transform={`translate(${c.ancre[0] + dx} ${c.ancre[1] - rang * 12})`} aria-hidden="true" className="trait">
        <polygon points="-12,-14 0,-8 0,6 -12,0" className="f-bois-face" />
        <polygon points="0,-8 12,-14 12,0 0,6" className="f-bois-cote" />
        <polygon points="0,-20 12,-14 0,-8 -12,-14" className="f-bois-dessus" />
      </g>
      <g transform={`translate(${ex + dx} ${ey + rang * 26})`} aria-hidden="true">
        <rect x={3} y={3} width={210} height={22} className="f-fonte" />
        <rect width={210} height={22} className="f-papier trait" />
        <text className="etiq" x={8} y={16}>
          {`${projet.id}, en ${projet.etape}`}
        </text>
      </g>
    </g>
  );
}

export function Scene(props: Props) {
  const { etats, validations, projets, figee, imageDe, focus, repere, animer, onFocus, onOuvrir, onOuvrirProjet } = props;
  const placement = useMemo(() => placer(etats, validations), [etats, validations]);
  const ordre = AGENTS.map((a) => a.id).filter((id) => placement.agents.some((p) => p.agent === id));
  const actif = focus && ordre.includes(focus) ? focus : ordre[0];
  const scene = useRef<SVGSVGElement>(null);
  const positions = useRef(new Map<AgentId, { x: number; y: number }>());

  // Une seule tabulation, flèches pour passer d'agent en agent dans l'ordre de la pointeuse (sprites.md § 9).
  function clavier(e: KeyboardEvent<SVGSVGElement>) {
    const cible = (e.target as Element).closest?.(".agent");
    if (!cible) return;
    const id = cible.getAttribute("data-agent") as AgentId;
    const i = ordre.indexOf(id);
    let suivant: AgentId | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") suivant = ordre[(i + 1) % ordre.length];
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") suivant = ordre[(i - 1 + ordre.length) % ordre.length];
    else if (e.key === "Home") suivant = ordre[0];
    else if (e.key === "End") suivant = ordre[ordre.length - 1];
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOuvrir(id, cible as HTMLElement);
      return;
    }
    if (!suivant) return;
    e.preventDefault();
    onFocus(suivant);
    const el = scene.current?.querySelector<SVGGElement>(`#agent-${suivant}`);
    el?.focus();
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  useEffect(() => {
    if (!repere) return;
    scene.current?.querySelector(`#agent-${repere}`)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [repere]);

  const agentsDe = (groupe: string, rang: number, dernier: boolean): ReactNode[] =>
    placement.agents
      .filter((p) => p.groupe === groupe && (p.marque === rang || (dernier && p.marque > rang)))
      .map((p) => (
        <Fragment key={p.agent}>
          <Agent
            pa={p}
            label={nomAccessible(etats, p.agent)}
            suspect={etats[p.agent].suspect !== null}
            actif={p.agent === actif}
            repere={p.agent === repere}
            animer={animer}
            onOuvrir={onOuvrir}
            onFocus={onFocus}
            positions={positions}
          />
          {p.panneau ? <Panneau p={p.panneau} id={p.agent} /> : null}
        </Fragment>
      ));

  const projetsParEtape = new Map<string, number>();
  function rendre(n: Noeud, cle: string, rangsMarques: Map<string, number>, totalMarques: Map<string, number>): ReactNode {
    if (typeof n === "string") return n;
    if (!Array.isArray(n)) {
      if (n.marque === "bulles") {
        return placement.agents.filter((p) => p.bulle).map((p) => <Bulle key={p.agent} b={p.bulle!} id={p.agent} />);
      }
      if (n.marque === "caisses") {
        return projets.map((p) => {
          const rang = projetsParEtape.get(p.etape) ?? 0;
          projetsParEtape.set(p.etape, rang + 1);
          return <Caisse key={p.id} projet={p} rang={rang} onOuvrir={onOuvrirProjet} />;
        });
      }
      if (n.marque === "calque-trajets") return null;
      const rang = rangsMarques.get(n.marque) ?? 0;
      rangsMarques.set(n.marque, rang + 1);
      return <Fragment key={cle}>{agentsDe(n.marque, rang, rang === (totalMarques.get(n.marque) ?? 1) - 1)}</Fragment>;
    }
    const [tag, attrs, enfants] = n;
    const a: Record<string, unknown> = { ...attrs, key: cle };
    const id = attrs.id ?? "";
    if (id.startsWith("ecran-")) {
      const etat = placement.ecrans[id.slice(6) as AgentId];
      a.className = `ecran${etat ? ` ${etat}` : ""}`;
    }
    if (id === "voyant-anthony" && placement.voyant) a.className = "allume";
    if (id.startsWith("resume-")) {
      return createElement(tag, a, placement.resumes[id.slice(7) as keyof typeof placement.resumes] ?? "");
    }
    return createElement(tag, a, ...enfants.map((e, i) => rendre(e, `${cle}.${i}`, rangsMarques, totalMarques)));
  }

  const totalMarques = useMemo(() => {
    const t = new Map<string, number>();
    const compter = (l: Noeud[]) => {
      for (const n of l) {
        if (Array.isArray(n)) compter(n[2]);
        else if (typeof n === "object") t.set(n.marque, (t.get(n.marque) ?? 0) + 1);
      }
    };
    compter(DECOR);
    return t;
  }, []);
  const rangs = new Map<string, number>();

  return (
    <svg
      ref={scene}
      id="scene"
      viewBox="0 0 1440 720"
      width="1440"
      height="720"
      role="group"
      aria-labelledby="t-scene"
      aria-describedby="lire-scene"
      className={figee ? "figee" : undefined}
      onKeyDown={clavier}
    >
      {DECOR.map((n, i) => rendre(n, String(i), rangs, totalMarques))}
      {figee && imageDe ? (
        <g className="plaque-figee" aria-hidden="true" transform="translate(600 330)">
          <rect x={3} y={3} width={240} height={40} className="f-fonte" />
          <rect width={240} height={40} className="plaque-figee-fond" />
          <text className="p-titre" x={120} y={26} textAnchor="middle">{`Image de ${heure(imageDe)}`}</text>
        </g>
      ) : null}
    </svg>
  );
}
