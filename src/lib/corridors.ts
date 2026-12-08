/**
 * Géographie des corridors routiers de BIM TRANS (coordonnées réelles des villes).
 * Sert à placer les camions sur la carte, à mesurer la distance restante et à recalculer l'heure d'arrivée.
 */
import type { Voyage } from '../data/types';
import { TODAY } from './format';

export interface Ville { nom: string; lat: number; lon: number; pays: string; frontiere?: boolean }

export const VILLES: Record<string, Ville> = {
  Durban: { nom: 'Durban', lat: -29.86, lon: 31.03, pays: 'ZA' },
  Johannesburg: { nom: 'Johannesburg', lat: -26.2, lon: 28.05, pays: 'ZA' },
  Beitbridge: { nom: 'Beitbridge', lat: -22.22, lon: 30.0, pays: 'ZA/ZW', frontiere: true },
  Harare: { nom: 'Harare', lat: -17.83, lon: 31.05, pays: 'ZW' },
  Chirundu: { nom: 'Chirundu', lat: -16.03, lon: 28.85, pays: 'ZW/ZM', frontiere: true },
  Lusaka: { nom: 'Lusaka', lat: -15.42, lon: 28.28, pays: 'ZM' },
  'Kapiri Mposhi': { nom: 'Kapiri Mposhi', lat: -13.97, lon: 28.68, pays: 'ZM' },
  Ndola: { nom: 'Ndola', lat: -12.96, lon: 28.64, pays: 'ZM' },
  Kitwe: { nom: 'Kitwe', lat: -12.8, lon: 28.21, pays: 'ZM' },
  Chingola: { nom: 'Chingola', lat: -12.53, lon: 27.85, pays: 'ZM' },
  Kasumbalesa: { nom: 'Kasumbalesa', lat: -12.26, lon: 27.8, pays: 'ZM/RDC', frontiere: true },
  Lubumbashi: { nom: 'Lubumbashi', lat: -11.66, lon: 27.48, pays: 'RDC' },
  Likasi: { nom: 'Likasi', lat: -10.98, lon: 26.73, pays: 'RDC' },
  Kolwezi: { nom: 'Kolwezi', lat: -10.72, lon: 25.47, pays: 'RDC' },
  'Dar es Salaam': { nom: 'Dar es Salaam', lat: -6.79, lon: 39.21, pays: 'TZ' },
  Morogoro: { nom: 'Morogoro', lat: -6.82, lon: 37.66, pays: 'TZ' },
  Iringa: { nom: 'Iringa', lat: -7.77, lon: 35.69, pays: 'TZ' },
  Mbeya: { nom: 'Mbeya', lat: -8.9, lon: 33.46, pays: 'TZ' },
  Tunduma: { nom: 'Tunduma', lat: -9.3, lon: 32.77, pays: 'TZ/ZM', frontiere: true },
  Mpika: { nom: 'Mpika', lat: -11.83, lon: 31.45, pays: 'ZM' },
  Matadi: { nom: 'Matadi', lat: -5.82, lon: 13.45, pays: 'RDC' },
  'Mbanza-Ngungu': { nom: 'Mbanza-Ngungu', lat: -5.25, lon: 14.86, pays: 'RDC' },
  Kasangulu: { nom: 'Kasangulu', lat: -4.59, lon: 15.17, pays: 'RDC' },
  Kinshasa: { nom: 'Kinshasa', lat: -4.32, lon: 15.31, pays: 'RDC' },
};

/** Tracés des corridors, dans l'ordre de la route. */
export const CORRIDORS: { id: string; nom: string; villes: string[] }[] = [
  { id: 'sud', nom: 'Corridor Sud — Durban', villes: ['Durban', 'Johannesburg', 'Beitbridge', 'Harare', 'Chirundu', 'Lusaka', 'Kapiri Mposhi', 'Ndola', 'Kitwe', 'Chingola', 'Kasumbalesa', 'Lubumbashi', 'Likasi', 'Kolwezi'] },
  { id: 'dar', nom: 'Corridor Dar es Salaam', villes: ['Dar es Salaam', 'Morogoro', 'Iringa', 'Mbeya', 'Tunduma', 'Mpika', 'Kapiri Mposhi'] },
  { id: 'ouest', nom: 'Corridor Ouest — Matadi', villes: ['Matadi', 'Mbanza-Ngungu', 'Kasangulu', 'Kinshasa'] },
];

/** Attente moyenne aux frontières sur 7 jours (relevés des chauffeurs). */
export const FRONTIERES: { nom: string; pays: string; attente: number; tendance: number; file: number }[] = [
  { nom: 'Kasumbalesa', pays: 'Zambie → RDC', attente: 2.5, tendance: +0.6, file: 1 },
  { nom: 'Tunduma', pays: 'Tanzanie → Zambie', attente: 1.8, tendance: -0.3, file: 0 },
  { nom: 'Beitbridge', pays: 'Afrique du Sud → Zimbabwe', attente: 1.3, tendance: -0.2, file: 0 },
  { nom: 'Chirundu', pays: 'Zimbabwe → Zambie', attente: 0.7, tendance: 0, file: 0 },
];

export const VITESSE_JOUR = 420; // km parcourus par jour de route, pauses comprises
const ROUTE = 1.22;              // détour moyen de la route par rapport à la ligne droite

export function km(a: Ville, b: Ville): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)) * ROUTE;
}

const nomVille = (lieu: string) => Object.keys(VILLES).find((v) => lieu.startsWith(v)) ?? lieu;

/** Villes traversées entre deux étapes, sur le corridor qui les contient toutes les deux. */
export function trajet(a: string, b: string): string[] {
  const A = nomVille(a), B = nomVille(b);
  for (const c of CORRIDORS) {
    const i = c.villes.indexOf(A), j = c.villes.indexOf(B);
    if (i >= 0 && j >= 0) return i <= j ? c.villes.slice(i, j + 1) : c.villes.slice(j, i + 1).reverse();
  }
  // Dar → Kolwezi : on passe par Kapiri Mposhi
  if (VILLES[A] && VILLES[B]) {
    const viaA = trajet(A, 'Kapiri Mposhi'), viaB = trajet('Kapiri Mposhi', B);
    if (viaA.length > 1 && viaB.length > 1) return [...viaA, ...viaB.slice(1)];
  }
  return [A, B].filter((v) => VILLES[v]);
}

export interface Suivi {
  v: Voyage;
  chemin: string[];        // toutes les villes du voyage
  fait: [number, number][]; // tracé parcouru (lat, lon)
  reste: [number, number][]; // tracé restant
  pos: [number, number];
  kmRestants: number;
  frontieresRestantes: string[];
  joursRestants: number;
  etaCalculee: Date;
  retardJours: number;      // > 0 : arrivée calculée après l'ETA promise
  aLaFrontiere: boolean;
}

/** Place le camion sur la route et recalcule son arrivée. */
export function suivre(v: Voyage): Suivi {
  const cps = v.checkpoints.map((c) => nomVille(c.lieu));
  const chemin: string[] = [];
  for (let i = 0; i < cps.length - 1; i++) {
    const t = trajet(cps[i], cps[i + 1]);
    chemin.push(...(i === 0 ? t : t.slice(1)));
  }
  const dernier = v.checkpoints.reduce((a, c, i) => (c.done ? i : a), 0);
  const aLaFrontiere = v.statut === 'Attente frontière';
  const ici = chemin.indexOf(cps[dernier]);
  const fini = dernier === cps.length - 1;
  // Le camion a quitté sa dernière étape validée : on l'avance d'une part du tronçon suivant.
  const part = aLaFrontiere || fini ? 0 : 0.12 + (v.progression % 7) / 25;
  const A = VILLES[chemin[ici]], B = VILLES[chemin[Math.min(ici + 1, chemin.length - 1)]];
  const pos: [number, number] = [A.lat + (B.lat - A.lat) * part, A.lon + (B.lon - A.lon) * part];

  const fait = [...chemin.slice(0, ici + 1).map((n) => [VILLES[n].lat, VILLES[n].lon] as [number, number]), pos];
  const reste = [pos, ...chemin.slice(ici + 1).map((n) => [VILLES[n].lat, VILLES[n].lon] as [number, number])];

  let kmRestants = km(A, B) * (1 - part);
  for (let i = ici + 1; i < chemin.length - 1; i++) kmRestants += km(VILLES[chemin[i]], VILLES[chemin[i + 1]]);
  if (fini) kmRestants = 0;

  const frontieresRestantes = chemin.slice(aLaFrontiere ? ici : ici + 1).filter((n) => VILLES[n].frontiere);
  const attente = frontieresRestantes.reduce((a, n) => a + (FRONTIERES.find((f) => f.nom === n)?.attente ?? 0), 0);
  const joursRestants = kmRestants / VITESSE_JOUR + attente;
  const etaCalculee = new Date(TODAY.getTime() + joursRestants * 86400000);
  const promise = new Date(v.etaArrivee + 'T18:00:00');
  const retardJours = Math.round(((etaCalculee.getTime() - promise.getTime()) / 86400000) * 10) / 10;

  return { v, chemin, fait, reste, pos, kmRestants: Math.round(kmRestants), frontieresRestantes, joursRestants, etaCalculee, retardJours, aLaFrontiere };
}
