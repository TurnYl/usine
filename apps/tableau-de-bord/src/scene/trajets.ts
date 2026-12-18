/**
 * Trajets (sprites.md § 6) : couloirs de devant (v = 12,8) et du fond (v = 9,3), un seul passage sous la tour (u = 4,5).
 * Chaque tronçon dure 100 ms par dalle (300 à 1 500 ms) en steps(n) ; trajet plafonné à 4 s.
 */
type Point = { x: number; y: number };

const ecran = (u: number, v: number): Point => ({ x: 632 + 16 * (u - v), y: 170 + 8 * (u + v) });
const iso = (p: Point) => {
  const a = (p.x - 632) / 16;
  const b = (p.y - 170) / 8;
  return { u: (a + b) / 2, v: (b - a) / 2 };
};
const dalles = (a: Point, b: Point) => {
  const p = iso(a);
  const q = iso(b);
  return Math.max(1, Math.round(Math.hypot(p.u - q.u, p.v - q.v)));
};

interface Porte {
  couloir: "devant" | "fond";
  u: number;
  chemin: Point[];
}

/** Porte la plus proche d'un point de destination, selon sa zone. */
function porteDe(p: Point): Porte {
  const { u, v } = iso(p);
  if (p.y < 260 && p.x > 520 && p.x < 760) return { couloir: "fond", u: 6.25, chemin: [{ x: 668, y: 154 }, { x: 668, y: 252 }] };
  if (v > 23.5) return { couloir: "devant", u: 14.5, chemin: [{ x: 267, y: 412 }, { x: 315, y: 388 }, { x: 488, y: 474 }, { x: 520, y: 458 }] };
  if (v < 9.3) {
    const porte = u < 16 ? 11 : u < 28 ? 22 : 34;
    return { couloir: "fond", u: porte, chemin: [ecran(porte, 9.3)] };
  }
  const porte = u < 8 ? 4 : u < 17 ? 12 : u < 27 ? 22 : 33;
  return { couloir: "devant", u: porte, chemin: [ecran(porte, 12.8)] };
}

export function chemin(depart: Point, arrivee: Point): Point[] {
  const a = porteDe(depart);
  const b = porteDe(arrivee);
  const v = (c: "devant" | "fond") => (c === "devant" ? 12.8 : 9.3);
  // Chaque chemin va de l'intérieur du lieu vers sa porte.
  const points: Point[] = [depart, ...a.chemin, ecran(a.u, v(a.couloir))];
  if (a.couloir !== b.couloir) {
    points.push(ecran(4.5, v(a.couloir)), ecran(4.5, v(b.couloir)));
  }
  points.push(ecran(b.u, v(b.couloir)), ...[...b.chemin].reverse(), arrivee);
  return points.filter((p, i) => i === 0 || p.x !== points[i - 1]!.x || p.y !== points[i - 1]!.y);
}

export function trajet(depart: Point, arrivee: Point): { images: Keyframe[]; duree: number } {
  const points = chemin(depart, arrivee);
  const troncons = points.slice(1).map((p, i) => {
    const n = dalles(points[i]!, p);
    return { n, ms: Math.min(1500, Math.max(300, n * 100)) };
  });
  const total = troncons.reduce((s, t) => s + t.ms, 0);
  const facteur = total > 4000 ? 4000 / total : 1;
  const duree = Math.round(total * facteur);
  let ecoule = 0;
  const images: Keyframe[] = [];
  points.forEach((p, i) => {
    const t = troncons[i];
    images.push({
      transform: `translate(${p.x}px, ${p.y}px)`,
      offset: duree ? ecoule / duree : 0,
      ...(t ? { easing: `steps(${t.n})` } : {}),
    });
    if (t) ecoule += t.ms * facteur;
  });
  if (images.length) images[images.length - 1]!.offset = 1;
  return { images, duree };
}
