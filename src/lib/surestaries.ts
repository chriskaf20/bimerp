/**
 * Coût des surestaries (demurrage / detention) facturées par les armateurs.
 * Grille par paliers, comme la plupart des armateurs : le tarif journalier augmente
 * avec la durée du dépassement. Paliers de démonstration, à remplacer par la grille de chaque armateur.
 */
import type { ConteneurSuivi } from '../data/mock2';
import { daysFromToday, TODAY } from './format';

export const PALIERS = [
  { jusqua: 7, coef: 1, label: 'J1 à J7' },
  { jusqua: 14, coef: 1.5, label: 'J8 à J14' },
  { jusqua: Infinity, coef: 2, label: 'J15 et au-delà' },
];

/** Tarif du n-ième jour de dépassement (n ≥ 1). */
export function tarifDuJour(base: number, n: number): number {
  const p = PALIERS.find((x) => n <= x.jusqua)!;
  return base * p.coef;
}

/** Coût cumulé de n jours de dépassement. */
export function coutCumule(base: number, n: number): number {
  let t = 0;
  for (let i = 1; i <= n; i++) t += tarifDuJour(base, i);
  return t;
}

export function palier(n: number): number {
  if (n <= 0) return 0;
  return PALIERS.findIndex((x) => n <= x.jusqua) + 1;
}

const jours = (a: string, b: string) => Math.round((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / 86400000);

export interface Exposition {
  c: ConteneurSuivi;
  restant: number;        // jours avant la fin de franchise (négatif = dépassée)
  depasse: number;        // jours déjà dépassés à ce jour
  engage: number;         // coût déjà dû à l'armateur
  joursPrevus: number;    // dépassement total si la date de sortie prévue tient
  projete: number;        // coût total si la date de sortie prévue tient
  tarifActuel: number;    // tarif du jour en cours (0 si encore en franchise)
}

export function exposition(c: ConteneurSuivi): Exposition {
  const restant = daysFromToday(c.franchiseFin);
  const fini = c.statut === 'Restitué';
  const depasse = fini ? Math.max(0, jours(c.franchiseFin, c.sortiePrevue)) : Math.max(0, -restant);
  const joursPrevus = Math.max(0, jours(c.franchiseFin, c.sortiePrevue), depasse);
  return {
    c, restant, depasse,
    engage: coutCumule(c.surestarieJour, depasse),
    joursPrevus,
    projete: coutCumule(c.surestarieJour, joursPrevus),
    tarifActuel: depasse > 0 && !fini ? tarifDuJour(c.surestarieJour, depasse + 1) : 0,
  };
}

/** Courbe du coût cumulé sur les prochains jours : selon le plan, et si rien ne bouge. */
export function courbe(cs: ConteneurSuivi[], nbJours = 21) {
  const actifs = cs.filter((c) => c.statut !== 'Restitué');
  return Array.from({ length: nbJours + 1 }, (_, k) => {
    const d = new Date(TODAY); d.setDate(d.getDate() + k);
    const iso = d.toISOString().slice(0, 10);
    let plan = 0; let inaction = 0;
    for (const c of actifs) {
      const surJour = Math.max(0, jours(c.franchiseFin, iso));
      const surPlan = Math.min(surJour, Math.max(0, jours(c.franchiseFin, c.sortiePrevue)));
      plan += coutCumule(c.surestarieJour, surPlan);
      inaction += coutCumule(c.surestarieJour, surJour);
    }
    return { jour: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), plan, inaction };
  });
}

export function ajouterJours(iso: string, n: number): string {
  const d = new Date(iso); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
