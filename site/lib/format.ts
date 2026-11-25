const nf = new Intl.NumberFormat("fr-FR");

/** 5522760 → "5 522 760" */
export const full = (n: number) => nf.format(n);

/** 5522760 → "5,5 M" ; 2376357734 → "2,38 Md" */
export function compact(n: number): string {
  const f = (v: number, d: number) => v.toLocaleString("fr-FR", { maximumFractionDigits: d });
  if (n >= 1e9) return `${f(n / 1e9, 1)} Md`;
  if (n >= 1e6) return `${f(n / 1e6, n >= 1e7 ? 0 : 1)} M`;
  if (n >= 1e3) return `${f(n / 1e3, n >= 1e4 ? 0 : 1)} k`;
  return String(n);
}

const months = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** "2026-11-17" → "17 nov. 2026" ; "2021-06" → "juin 2021" ; "2017" → "2017" */
export function date(iso: string, withYear = true): string {
  const [y, m, d] = iso.split("-");
  if (!m) return y;
  const mo = months[+m - 1];
  if (!d) return `${mo.replace(".", "")} ${y}`;
  return withYear ? `${+d} ${mo} ${y}` : `${+d} ${mo}`;
}

export const year = (iso?: string) => (iso ? iso.slice(0, 4) : "");

/** Durée écoulée entre deux dates ISO : "il y a 3 jours", "il y a 2 semaines"… */
export function ago(iso: string, now: string): string {
  const d = Math.max(0, Math.round((Date.parse(now) - Date.parse(iso)) / 86400000));
  if (d === 0) return "aujourd'hui";
  if (d === 1) return "hier";
  if (d < 14) return `il y a ${d} jours`;
  if (d < 60) return `il y a ${Math.round(d / 7)} semaines`;
  if (d < 365) return `il y a ${Math.round(d / 30)} mois`;
  const y = Math.round(d / 365);
  return `il y a ${y} an${y > 1 ? "s" : ""}`;
}

/** 1618 → "26:58" */
export function duration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
