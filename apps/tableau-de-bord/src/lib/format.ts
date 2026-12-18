/** Heures, durées et nombres au format des maquettes (§ 0) : « 15 h 42 », « 1 h 05 », « 68 900 ». */
const FINE = "\u202f";

export function heure(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${d.getHours()}${FINE}h${FINE}${String(d.getMinutes()).padStart(2, "0")}`;
}

export function date(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function duree(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60_000));
  if (min < 60) return `${min}${FINE}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}${FINE}h${FINE}${String(min % 60).padStart(2, "0")}`;
  return `${Math.floor(h / 24)}${FINE}j ${h % 24}${FINE}h`;
}

export function nombre(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n).replace(/\s/g, FINE);
}
